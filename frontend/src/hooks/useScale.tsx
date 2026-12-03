import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { WeihengClient, type ConnectOptions, type ConnectionStatus } from '../ble/weiheng-client'
import type { ScalePacket } from '../ble/weiheng-protocol'

const MAX_LOG_LINES = 100

interface ScaleContextValue {
  supported: boolean
  status: ConnectionStatus
  deviceName: string | null
  /** Paket terakhir dari timbangan, null jika belum ada */
  packet: ScalePacket | null
  packetCount: number
  /** Pesan kesalahan terakhir untuk pengguna */
  error: string | null
  /** Log terbaru di atas */
  log: string[]
  connect: (options?: ConnectOptions) => Promise<void>
  disconnect: () => void
  retry: () => void
  sendCommand: (byte: number) => Promise<void>
  clearError: () => void
}

const ScaleContext = createContext<ScaleContextValue | null>(null)

/**
 * Menyimpan satu koneksi timbangan untuk seluruh aplikasi, sehingga koneksi tidak putus
 * saat pindah halaman.
 */
export function ScaleProvider({ children }: { children: ReactNode }) {
  const [client] = useState(() => new WeihengClient())
  const [status, setStatus] = useState<ConnectionStatus>('disconnected')
  const [deviceName, setDeviceName] = useState<string | null>(null)
  const [packet, setPacket] = useState<ScalePacket | null>(null)
  const [packetCount, setPacketCount] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [log, setLog] = useState<string[]>([])

  useEffect(() => {
    client.setHandlers({
      onStatus: (s, name) => {
        setStatus(s)
        setDeviceName(name)
        if (s === 'connected') setError(null)
      },
      onPacket: (p) => {
        setPacket(p)
        setPacketCount((c) => c + 1)
      },
      onLog: (message) => {
        const time = new Date().toLocaleTimeString('id-ID', { hour12: false })
        setLog((prev) => [`${time}  ${message}`, ...prev].slice(0, MAX_LOG_LINES))
      },
      onError: setError,
    })
    // Koneksi sengaja tidak diputus di sini (StrictMode memanggil cleanup saat development).
    return () => client.setHandlers({})
  }, [client])

  const connect = useCallback(
    async (options?: ConnectOptions) => {
      setError(null)
      await client.connect(options)
    },
    [client],
  )

  const sendCommand = useCallback(
    async (byte: number) => {
      try {
        await client.sendCommand(byte)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Gagal mengirim perintah')
      }
    },
    [client],
  )

  const value = useMemo<ScaleContextValue>(
    () => ({
      supported: WeihengClient.isSupported(),
      status,
      deviceName,
      packet,
      packetCount,
      error,
      log,
      connect,
      disconnect: () => client.disconnect(),
      retry: () => client.retry(),
      sendCommand,
      clearError: () => setError(null),
    }),
    [client, status, deviceName, packet, packetCount, error, log, connect, sendCommand],
  )

  return <ScaleContext.Provider value={value}>{children}</ScaleContext.Provider>
}

/** Akses koneksi timbangan. Harus dipakai di dalam ScaleProvider. */
export function useScale(): ScaleContextValue {
  const ctx = useContext(ScaleContext)
  if (!ctx) throw new Error('useScale harus dipakai di dalam ScaleProvider')
  return ctx
}