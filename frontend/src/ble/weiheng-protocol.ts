/**
 * Protokol BLE timbangan WeiHeng (service 0xFFE0).
 * Modul ini murni (tanpa React/DOM) supaya mudah diuji.
 */

export const SERVICE_UUID = '0000ffe0-0000-1000-8000-00805f9b34fb'
/** Uplink: timbangan mengirim berat (Notify, 5 byte). */
export const NOTIFY_UUID = '0000ffe1-0000-1000-8000-00805f9b34fb'
/** Downlink: aplikasi mengirim perintah (Write, 1 byte). */
export const WRITE_UUID = '0000ffe2-0000-1000-8000-00805f9b34fb'
export const PACKET_LENGTH = 5

/** Kode unit pada byte ke-4 (bit 3-0) dan pada perintah set unit. */
export const UNIT_CODES = {
  g: 1,
  kg: 2,
  jin: 3,
  lb: 4,
  oz: 5,
  tl: 6,
  hkj: 7,
  lb_oz: 8,
  n: 9,
  viss: 10,
  ml: 11,
} as const

export type KnownUnit = keyof typeof UNIT_CODES
export type UnitName = KnownUnit | 'unknown'

const UNIT_BY_CODE = new Map<number, KnownUnit>(
  (Object.entries(UNIT_CODES) as [KnownUnit, number][]).map(([name, code]) => [code, name]),
)

/** Unit yang berat-nya terdiri dari dua bagian (besar:kecil), mis. catty:liang. */
const TWO_PART_UNITS: ReadonlySet<UnitName> = new Set<UnitName>(['tl', 'hkj', 'lb_oz'])

export const UNIT_LABEL: Record<UnitName, string> = {
  g: 'g',
  kg: 'kg',
  jin: 'jin',
  lb: 'lb',
  oz: 'oz',
  tl: 'tl (catty Taiwan)',
  hkj: 'hkj (catty HK)',
  lb_oz: 'lb:oz',
  n: 'N',
  viss: 'viss',
  ml: 'ml',
  unknown: '?',
}

/** Satuan yang diterima backend. */
export type ApiUnit = 'G' | 'KG' | 'LB' | 'OZ'

/** @returns satuan untuk API, atau null jika unit timbangan tidak boleh disimpan (MVP: g, kg, lb) */
export function toApiUnit(unit: UnitName): ApiUnit | null {
  switch (unit) {
    case 'g':
      return 'G'
    case 'kg':
      return 'KG'
    case 'lb':
      return 'LB'
    case 'oz':
      return 'OZ'
    default:
      return null
  }
}

export interface ScalePacket {
  /** 5 byte dalam hex tanpa spasi, mis. "0004DD0224" (dikirim ke backend sebagai rawPacket) */
  rawHex: string
  unit: UnitName
  unitCode: number
  /** Jumlah angka desimal (0-3) */
  decimals: number
  /** Teks berat tepat seperti di layar timbangan, mis. "12.45", "-1.00", atau "15:10.0" (dua bagian) */
  display: string
  /** Berat bertanda sebagai angka. null untuk unit dua bagian (tl, hkj, lb:oz) */
  value: number | null
  /** Terisi hanya untuk unit dua bagian */
  twoPart: { major: number; minorText: string } | null
  negative: boolean
  overload: boolean
  /** Berat terkunci/stabil (byte 4 bit 5) */
  locked: boolean
  backlight: boolean
  /** Level baterai 0-4 (jumlah batang) */
  battery: number
}

/** Menyisipkan titik desimal ke bilangan bulat tanpa melewati floating point. */
function insertDecimalPoint(integer: number, decimals: number): string {
  if (decimals === 0) return String(integer)
  const digits = String(integer).padStart(decimals + 1, '0')
  return `${digits.slice(0, -decimals)}.${digits.slice(-decimals)}`
}

/**
 * Menguraikan satu paket uplink 5 byte dari characteristic 0xFFE1.
 * @throws RangeError jika panjang paket bukan 5 byte
 */
export function parsePacket(bytes: Uint8Array): ScalePacket {
  if (bytes.length !== PACKET_LENGTH) {
    throw new RangeError(`Paket harus ${PACKET_LENGTH} byte, diterima ${bytes.length}`)
  }
  const b1 = bytes[0]
  const b2 = bytes[1]
  const b3 = bytes[2]
  const b4 = bytes[3]
  const b5 = bytes[4]

  const backlight = (b4 & 0x80) !== 0
  const overload = (b4 & 0x40) !== 0
  const locked = (b4 & 0x20) !== 0
  const negative = (b4 & 0x10) !== 0
  const unitCode = b4 & 0x0f
  const unit: UnitName = UNIT_BY_CODE.get(unitCode) ?? 'unknown'

  const decimals = (b5 >> 4) & 0x03
  const battery = Math.min(b5 & 0x0f, 4)

  let display: string
  let value: number | null
  let twoPart: ScalePacket['twoPart'] = null

  if (TWO_PART_UNITS.has(unit)) {
    // Bagian besar (catty/lb) selalu bilangan bulat, bagian kecil (liang/oz) boleh desimal.
    const major = b1 * 256 + b2
    const minorText = decimals > 0 ? (b3 / 10 ** decimals).toFixed(decimals) : String(b3)
    twoPart = { major, minorText }
    display = `${negative ? '-' : ''}${major}:${minorText}`
    value = null
  } else {
    const integer = b1 * 65536 + b2 * 256 + b3
    const text = insertDecimalPoint(integer, decimals)
    display = negative ? `-${text}` : text
    value = Number(display)
  }

  return {
    rawHex: toHex(bytes),
    unit,
    unitCode,
    decimals,
    display,
    value,
    twoPart,
    negative,
    overload,
    locked,
    backlight,
    battery,
  }
}

/** Byte ke hex huruf besar tanpa spasi, mis. "0004DD0224". */
export function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('').toUpperCase()
}

/** "0004DD0224" -> "00 04 DD 02 24" (untuk tampilan). */
export function formatHex(hex: string): string {
  return hex.match(/../g)?.join(' ') ?? hex
}

export interface CommandOptions {
  tare?: boolean
  toggleLock?: boolean
  /** Set unit tertentu */
  unit?: KnownUnit
  /** Pindah ke unit berikutnya. Jika diisi, mengalahkan `unit` */
  nextUnit?: boolean
}

/**
 * Membangun byte perintah (downlink 0xFFE2, kelompok perintah 00).
 * Beberapa opsi bisa digabung dalam satu byte, mis. tare + unit berikutnya = 0x1F.
 */
export function buildCommand(options: CommandOptions): number {
  let byte = 0
  if (options.toggleLock) byte |= 0x20
  if (options.tare) byte |= 0x10
  if (options.nextUnit) byte |= 0x0f
  else if (options.unit) byte |= UNIT_CODES[options.unit]
  return byte
}