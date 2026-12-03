import type { ApiUnit } from '../ble/weiheng-protocol'

export const API_UNIT_LABEL: Record<ApiUnit, string> = { G: 'g', KG: 'kg', LB: 'lb', OZ: 'oz' }

/** Zona waktu tampilan. Server menyimpan UTC, tampilan selalu WIB. */
const DISPLAY_ZONE = 'Asia/Jakarta'

/** Angka dengan titik desimal tanpa nol di belakang, maksimal 3 desimal. 12.450 -> "12.45" */
export function formatNumber(value: number, maxDecimals = 3): string {
  return String(Number(value.toFixed(maxDecimals)))
}

/** "12.45 kg" */
export function formatWeight(value: number, unit: ApiUnit): string {
  return `${formatNumber(value)} ${API_UNIT_LABEL[unit]}`
}

/**
 * Gram ke kilogram tanpa nol di belakang, mis. 1300 -> "1.3", 12450 -> "12.45".
 * Sengaja tidak memakai format "1.300": di Indonesia titik berarti ribuan, jadi terbaca seribu tiga ratus.
 */
export function gramsToKg(grams: number): string {
  return formatNumber(grams / 1000)
}

/** Waktu ISO (UTC) ke tampilan WIB, mis. "03 Des 2026, 14.52". */
export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('id-ID', {
    timeZone: DISPLAY_ZONE,
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
}

/** Tanggal untuk <input type="date"> (yyyy-mm-dd), memakai tanggal lokal perangkat. */
export function toDateInputValue(date: Date): string {
  const mm = String(date.getMonth() + 1).padStart(2, '0')
  const dd = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${mm}-${dd}`
}

/** Tanggal yang sama satu bulan sebelumnya. Jika harinya tidak ada (31 Mar -> 28 Feb), dipakai hari terakhir bulan itu. */
export function oneMonthBefore(date: Date): Date {
  const result = new Date(date.getFullYear(), date.getMonth() - 1, 1)
  const lastDay = new Date(result.getFullYear(), result.getMonth() + 1, 0).getDate()
  result.setDate(Math.min(date.getDate(), lastDay))
  return result
}

/** Rentang bawaan riwayat: satu bulan terakhir sampai hari ini. */
export function defaultDateRange(now = new Date()): { from: string; to: string } {
  return { from: toDateInputValue(oneMonthBefore(now)), to: toDateInputValue(now) }
}