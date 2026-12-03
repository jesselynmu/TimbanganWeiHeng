import { useState } from 'react'
import UnitChip from '../../../components/UnitChip'
import { formatDateTime, formatNumber } from '../../../utils/format'
import { deleteWeighing, type Weighing } from '../../../utils/weighingsApi'

interface Props {
  item: Weighing
  onClose: () => void
  /** Dipanggil setelah data berhasil dihapus */
  onDeleted: () => void
}

/** Detail satu penimbangan, dengan hapus (didahului konfirmasi). */
export default function WeighingDetailModal({ item, onClose, onDeleted }: Props) {
  const [confirming, setConfirming] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleDelete() {
    setDeleting(true)
    setError(null)
    try {
      await deleteWeighing(item.id)
      onDeleted()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus')
      setDeleting(false)
    }
  }

  const rows: [string, string][] = [
    ['Setara', `${formatNumber(item.weightGrams)} g`],
    ['Waktu', formatDateTime(item.weighedAt)],
    ['Dicatat oleh', item.recordedBy],
    ['Baterai', item.batteryLevel === null ? '-' : `${item.batteryLevel} dari 4 batang`],
    ['Batch', item.batchLabel ?? '-'],
    ['Catatan', item.note ?? '-'],
    ['Paket mentah', item.rawPacket],
  ]

  return (
    <div
      className="fixed inset-0 z-40 flex items-end justify-center bg-brand-950/50 backdrop-blur-sm md:items-center"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Detail penimbangan"
        className="animate-rise w-full max-w-md overflow-hidden rounded-t-3xl bg-white shadow-2xl md:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-gradient-to-br from-brand-700 to-brand-900 px-6 py-5 text-white">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-200">Berat</p>
          <p className="mt-1 flex items-center gap-3 text-4xl font-black tabular-nums tracking-tight">
            {formatNumber(item.weightValue)}
            <UnitChip unit={item.unit} />
          </p>
        </div>

        <div className="p-5">
          <dl className="divide-y divide-slate-100 text-sm">
            {rows.map(([name, value]) => (
              <div key={name} className="flex justify-between gap-4 py-2.5">
                <dt className="text-slate-500">{name}</dt>
                <dd className="break-all text-right font-medium text-ink">{value}</dd>
              </div>
            ))}
          </dl>

          {error && (
            <p role="alert" className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}

          {confirming ? (
            <div className="mt-4 space-y-2">
              <p className="text-sm text-slate-700">Hapus data penimbangan ini?</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setConfirming(false)}
                  disabled={deleting}
                  className="rounded-xl border border-slate-200 py-3 font-medium text-slate-700 disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  onClick={() => void handleDelete()}
                  disabled={deleting}
                  className="rounded-xl bg-red-600 py-3 font-semibold text-white disabled:opacity-50"
                >
                  {deleting ? 'Menghapus...' : 'Ya, hapus'}
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button onClick={onClose} className="rounded-xl bg-brand-700 py-3 font-semibold text-white hover:bg-brand-600">
                Tutup
              </button>
              <button
                onClick={() => setConfirming(true)}
                className="rounded-xl border border-red-200 py-3 font-semibold text-red-600 hover:bg-red-50"
              >
                Hapus
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}