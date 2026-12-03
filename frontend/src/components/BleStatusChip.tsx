import type { ConnectionStatus } from '../ble/weiheng-client'

const STYLES: Record<ConnectionStatus, { dot: string; label: string }> = {
  disconnected: { dot: 'bg-white/40', label: 'Terputus' },
  connecting: { dot: 'bg-amber-300 animate-pulse', label: 'Menyambung' },
  reconnecting: { dot: 'bg-amber-300 animate-pulse', label: 'Menyambung ulang' },
  connected: { dot: 'bg-brand-300', label: 'Terhubung' },
}

/** Indikator status BLE di navbar (dirancang untuk latar hijau tua). */
export default function BleStatusChip({
  status,
  deviceName,
}: {
  status: ConnectionStatus
  deviceName?: string | null
}) {
  const style = STYLES[status]
  const label = status === 'connected' && deviceName ? deviceName : style.label
  return (
    <span
      title={label}
      className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-sm font-medium text-white ring-1 ring-white/15"
    >
      <span className="relative flex h-2.5 w-2.5">
        {status === 'connected' && (
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-300 opacity-60" />
        )}
        <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${style.dot}`} />
      </span>
      <span className="hidden sm:inline">{label}</span>
    </span>
  )
}