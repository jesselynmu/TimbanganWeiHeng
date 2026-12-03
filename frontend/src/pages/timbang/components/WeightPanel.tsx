import { UNIT_LABEL, type ScalePacket } from '../../../ble/weiheng-protocol'
import { BatteryIcon, LockIcon } from '../../../components/Icons'

function LockBadge({ locked }: { locked: boolean }) {
  return locked ? (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-300 px-3 py-1 text-xs font-bold text-brand-950">
      <LockIcon className="h-3.5 w-3.5" />
      Terkunci
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/80">
      <span className="h-2 w-2 animate-pulse rounded-full bg-amber-300" />
      Berat berubah
    </span>
  )
}

/** Panel berat besar. `dimmed` meredupkan angka terakhir saat koneksi terputus. */
export default function WeightPanel({ packet, dimmed }: { packet: ScalePacket | null; dimmed: boolean }) {
  const text = !packet ? '--.--' : packet.overload ? 'O_Ld' : packet.display

  return (
    <section
      aria-label="Berat saat ini"
      className={`animate-rise relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-700 via-brand-800 to-brand-950 p-6 text-white shadow-card transition-opacity md:p-8 ${
        dimmed && packet ? 'opacity-60' : ''
      }`}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_0%,rgba(255,255,255,0.14),transparent_55%)]" />

      <div className="relative">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-200">Berat</span>
          {packet ? (
            <LockBadge locked={packet.locked} />
          ) : (
            <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-white/60">Menunggu timbangan</span>
          )}
        </div>

        <p className="mt-6 flex items-baseline justify-center gap-3">
          <span
            className={`text-[clamp(3rem,14vw,6.5rem)] font-black leading-none tracking-tight tabular-nums ${
              !packet ? 'text-white/25' : packet.overload ? 'text-red-300' : ''
            }`}
          >
            {text}
          </span>
          {packet && !packet.overload && (
            <span className="rounded-xl bg-white/10 px-3 py-1 text-xl font-semibold text-brand-100 md:text-2xl">
              {UNIT_LABEL[packet.unit]}
            </span>
          )}
        </p>

        <div className="mt-6 flex items-center justify-between text-sm text-brand-200">
          {packet ? (
            <>
              <span className="inline-flex items-center gap-2">
                <BatteryIcon level={packet.battery} className={`h-4 w-7 ${packet.battery === 0 ? 'text-red-300' : ''}`} />
                Baterai
              </span>
              {packet.negative && <span className="font-medium text-amber-300">Nilai negatif</span>}
            </>
          ) : (
            <span>Hubungkan timbangan untuk mulai</span>
          )}
        </div>
      </div>
    </section>
  )
}