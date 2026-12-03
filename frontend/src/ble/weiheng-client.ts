import {
  NOTIFY_UUID,
  PACKET_LENGTH,
  SERVICE_UUID,
  WRITE_UUID,
  formatHex,
  parsePacket,
  type ScalePacket,
} from './weiheng-protocol'

export type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'reconnecting'

export interface ClientHandlers {
  onStatus?: (status: ConnectionStatus, deviceName: string | null) => void
  onPacket?: (packet: ScalePacket) => void
  onLog?: (message: string) => void
  /** Pesan kesalahan yang layak ditampilkan ke pengguna */
  onError?: (message: string) => void
}

export interface ConnectOptions {
  /** Tampilkan semua perangkat BLE (berguna untuk debug jika nama perangkat bukan "WeiHeng") */
  acceptAll?: boolean
}

/** Jeda antar percobaan sambung ulang otomatis (ms). Setelah habis, berhenti dan minta pengguna menekan tombol. */
const RECONNECT_DELAYS_MS = [1000, 2000, 4000, 8000, 15000]

/**
 * Koneksi Web Bluetooth ke timbangan WeiHeng: memilih perangkat, membuka notifikasi berat,
 * mengirim perintah, dan menyambung ulang otomatis jika terputus.
 * Kelas ini tidak bergantung pada React.
 */
export class WeihengClient {
  private handlers: ClientHandlers = {}
  private device: BluetoothDevice | null = null
  private notifyChar: BluetoothRemoteGATTCharacteristic | null = null
  private writeChar: BluetoothRemoteGATTCharacteristic | null = null
  private status: ConnectionStatus = 'disconnected'
  private manualDisconnect = false
  private reconnectTimer: number | null = null
  private reconnectAttempt = 0

  /** Web Bluetooth hanya ada di Chrome/Edge (bukan Safari iOS) dan hanya di HTTPS atau localhost. */
  static isSupported(): boolean {
    return typeof navigator !== 'undefined' && 'bluetooth' in navigator
  }

  setHandlers(handlers: ClientHandlers): void {
    this.handlers = handlers
  }

  getStatus(): ConnectionStatus {
    return this.status
  }

  getDeviceName(): string | null {
    return this.device?.name ?? null
  }

  /**
   * Membuka dialog pilih perangkat lalu menyambung. Tidak melempar error:
   * hasilnya dilaporkan lewat onStatus dan onError. Harus dipanggil dari klik pengguna.
   */
  async connect(options: ConnectOptions = {}): Promise<void> {
    if (!WeihengClient.isSupported()) {
      this.handlers.onError?.('Browser ini tidak mendukung Web Bluetooth. Gunakan Chrome atau Edge.')
      return
    }
    if (this.status === 'connecting' || this.status === 'connected') return

    this.manualDisconnect = false
    this.clearReconnectTimer()
    this.reconnectAttempt = 0
    this.setStatus('connecting')

    try {
      const device = await navigator.bluetooth.requestDevice(
        options.acceptAll
          ? { acceptAllDevices: true, optionalServices: [SERVICE_UUID] }
          : { filters: [{ namePrefix: 'WeiHeng' }], optionalServices: [SERVICE_UUID] },
      )
      this.attachDevice(device)
      await this.openGatt()
      this.setStatus('connected')
      this.log(`Terhubung ke ${device.name ?? 'perangkat tanpa nama'}`)
    } catch (err) {
      this.releaseGatt()
      this.setStatus('disconnected')
      if (err instanceof DOMException && err.name === 'NotFoundError') {
        // Pengguna menutup dialog tanpa memilih perangkat: bukan kesalahan.
        this.log('Pemilihan perangkat dibatalkan')
        return
      }
      this.handlers.onError?.(describeError(err))
    }
  }

  /** Memutus koneksi atas permintaan pengguna (tidak menyambung ulang otomatis). */
  disconnect(): void {
    this.manualDisconnect = true
    this.clearReconnectTimer()
    if (this.device?.gatt?.connected) this.device.gatt.disconnect()
    this.releaseGatt()
    this.setStatus('disconnected')
    this.log('Diputus oleh pengguna')
  }

  /** Mencoba menyambung ulang ke perangkat yang sudah dipilih tanpa dialog (setelah percobaan otomatis habis). */
  retry(): void {
    if (!this.device || this.status === 'connected' || this.status === 'connecting') return
    this.manualDisconnect = false
    this.reconnectAttempt = 0
    this.scheduleReconnect()
  }

  /**
   * Mengirim satu byte perintah ke timbangan (characteristic 0xFFE2).
   * @throws Error jika belum terhubung atau penulisan gagal
   */
  async sendCommand(byte: number): Promise<void> {
    const characteristic = this.writeChar
    if (!characteristic || this.status !== 'connected') {
      throw new Error('Timbangan belum terhubung')
    }
    const data = new Uint8Array([byte & 0xff])
    try {
      await characteristic.writeValueWithResponse(data)
    } catch {
      // Beberapa perangkat hanya menerima write tanpa response.
      await characteristic.writeValueWithoutResponse(data)
    }
    this.log(`Kirim perintah 0x${data[0].toString(16).padStart(2, '0').toUpperCase()}`)
  }

  private attachDevice(device: BluetoothDevice): void {
    this.device?.removeEventListener('gattserverdisconnected', this.onDisconnected)
    this.device = device
    device.addEventListener('gattserverdisconnected', this.onDisconnected)
  }

  /** Membuka koneksi GATT, mengambil characteristic, dan menyalakan notifikasi. */
  private async openGatt(): Promise<void> {
    const gatt = this.device?.gatt
    if (!gatt) throw new Error('Perangkat tidak mendukung GATT')

    const server = await gatt.connect()
    const service = await server.getPrimaryService(SERVICE_UUID)
    const notify = await service.getCharacteristic(NOTIFY_UUID)
    const write = await service.getCharacteristic(WRITE_UUID)

    this.notifyChar?.removeEventListener('characteristicvaluechanged', this.onValueChanged)
    notify.addEventListener('characteristicvaluechanged', this.onValueChanged)
    await notify.startNotifications()

    this.notifyChar = notify
    this.writeChar = write
  }

  private releaseGatt(): void {
    this.notifyChar?.removeEventListener('characteristicvaluechanged', this.onValueChanged)
    this.notifyChar = null
    this.writeChar = null
  }

  private onValueChanged = (event: Event): void => {
    const value = (event.target as BluetoothRemoteGATTCharacteristic).value
    if (!value) return
    const bytes = new Uint8Array(value.buffer, value.byteOffset, value.byteLength)

    if (bytes.length === 0 || bytes.length % PACKET_LENGTH !== 0) {
      this.log(`Paket diabaikan (${bytes.length} byte): ${formatHex(toHexLocal(bytes))}`)
      return
    }
    // Jika beberapa paket tergabung dalam satu notifikasi, proses berurutan.
    for (let i = 0; i < bytes.length; i += PACKET_LENGTH) {
      try {
        this.handlers.onPacket?.(parsePacket(bytes.slice(i, i + PACKET_LENGTH)))
      } catch (err) {
        this.log(`Gagal membaca paket: ${describeError(err)}`)
      }
    }
  }

  private onDisconnected = (): void => {
    this.releaseGatt()
    if (this.manualDisconnect) {
      this.setStatus('disconnected')
      return
    }
    this.log('Sambungan terputus, mencoba menyambung ulang')
    this.scheduleReconnect()
  }

  private scheduleReconnect(): void {
    this.clearReconnectTimer()
    if (this.reconnectAttempt >= RECONNECT_DELAYS_MS.length) {
      this.reconnectAttempt = 0
      this.setStatus('disconnected')
      this.handlers.onError?.('Sambungan terputus. Tekan "Sambung ulang" atau "Hubungkan".')
      return
    }
    const delay = RECONNECT_DELAYS_MS[this.reconnectAttempt]
    this.reconnectAttempt += 1
    this.setStatus('reconnecting')

    this.reconnectTimer = window.setTimeout(async () => {
      this.reconnectTimer = null
      try {
        await this.openGatt()
        this.reconnectAttempt = 0
        this.setStatus('connected')
        this.log('Tersambung kembali')
      } catch {
        if (!this.manualDisconnect) this.scheduleReconnect()
      }
    }, delay)
  }

  private clearReconnectTimer(): void {
    if (this.reconnectTimer !== null) {
      window.clearTimeout(this.reconnectTimer)
      this.reconnectTimer = null
    }
  }

  private setStatus(status: ConnectionStatus): void {
    this.status = status
    this.handlers.onStatus?.(status, this.getDeviceName())
  }

  private log(message: string): void {
    this.handlers.onLog?.(message)
  }
}

function toHexLocal(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('').toUpperCase()
}

/** Mengubah error Web Bluetooth menjadi pesan yang bisa dipahami pengguna. */
function describeError(err: unknown): string {
  if (err instanceof DOMException) {
    switch (err.name) {
      case 'SecurityError':
        return 'Bluetooth diblokir. Pastikan halaman dibuka lewat HTTPS atau localhost dan izin Bluetooth aktif.'
      case 'NetworkError':
        return 'Gagal tersambung ke timbangan. Pastikan timbangan menyala dan berada di dekat perangkat.'
      case 'NotSupportedError':
        return 'Perangkat ini tidak memiliki service yang dibutuhkan (0xFFE0).'
      default:
        return `${err.name}: ${err.message}`
    }
  }
  return err instanceof Error ? err.message : 'Terjadi kesalahan tidak dikenal'
}