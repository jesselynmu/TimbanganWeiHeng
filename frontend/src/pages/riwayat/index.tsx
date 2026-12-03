import { useEffect, useState } from 'react'
import { InboxIcon } from '../../components/Icons'
import Toast, { type ToastState } from '../../components/Toast'
import UnitChip from '../../components/UnitChip'
import { defaultDateRange, formatDateTime, formatNumber, gramsToKg } from '../../utils/format'
import { listWeighings, type PageResponse, type Weighing } from '../../utils/weighingsApi'
import WeighingDetailModal from './components/WeighingDetailModal'

const PAGE_SIZE = 20

interface DateFilter {
  from?: string
  to?: string
}

export default function RiwayatPage() {
  // Bawaan: satu bulan terakhir sampai hari ini.
  const [initialRange] = useState(() => defaultDateRange())
  const [page, setPage] = useState(0)
  const [fromInput, setFromInput] = useState(initialRange.from)
  const [toInput, setToInput] = useState(initialRange.to)
  const [filter, setFilter] = useState<DateFilter>(initialRange)
  const [filterError, setFilterError] = useState<string | null>(null)
  const [data, setData] = useState<PageResponse<Weighing> | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selected, setSelected] = useState<Weighing | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [toast, setToast] = useState<ToastState | null>(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    listWeighings({ page, size: PAGE_SIZE, ...filter })
      .then((result) => {
        if (!cancelled) setData(result)
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Gagal memuat riwayat')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [page, filter, reloadKey])

  function applyFilter() {
    if (fromInput && toInput && toInput < fromInput) {
      setFilterError('Tanggal akhir tidak boleh sebelum tanggal awal')
      return
    }
    setFilterError(null)
    setPage(0)
    setFilter({ from: fromInput || undefined, to: toInput || undefined })
  }

  function resetFilter() {
    const range = defaultDateRange()
    setFromInput(range.from)
    setToInput(range.to)
    setFilterError(null)
    setPage(0)
    setFilter(range)
  }

  function handleDeleted() {
    setSelected(null)
    setToast({ kind: 'success', message: 'Data dihapus' })
    setReloadKey((k) => k + 1)
  }

  const items = data?.items ?? []
  const totalPages = data?.totalPages ?? 0
  const dateInput =
    'mt-1 block w-full rounded-xl border border-brand-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-600 focus:ring-4 focus:ring-brand-600/15'

  return (
    <div className="space-y-4">
      <Toast toast={toast} onClose={() => setToast(null)} />

      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">Riwayat</h1>
          <p className="text-sm text-slate-500">{data ? `${data.totalElements} data penimbangan` : 'Memuat...'}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 rounded-2xl bg-white p-4 shadow-card ring-1 ring-brand-900/5 md:grid-cols-[1fr_1fr_auto_auto] md:items-end">
        <label className="text-sm font-medium text-slate-600">
          Dari
          <input type="date" value={fromInput} onChange={(e) => setFromInput(e.target.value)} className={dateInput} />
        </label>
        <label className="text-sm font-medium text-slate-600">
          Sampai
          <input type="date" value={toInput} onChange={(e) => setToInput(e.target.value)} className={dateInput} />
        </label>
        <button onClick={applyFilter} className="rounded-xl bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-600">
          Terapkan
        </button>
        <button onClick={resetFilter} className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50">
          Reset
        </button>
        {filterError && <p className="col-span-2 text-sm text-red-600 md:col-span-4">{filterError}</p>}
      </div>

      {error && (
        <div role="alert" className="flex items-center justify-between gap-3 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-100">
          <span>{error}</span>
          <button onClick={() => setReloadKey((k) => k + 1)} className="rounded-lg border border-red-200 px-3 py-1 font-medium">
            Coba lagi
          </button>
        </div>
      )}

      {loading && !data ? (
        <div className="space-y-2" aria-label="Memuat">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-16 animate-pulse rounded-2xl bg-brand-100/60" />
          ))}
        </div>
      ) : items.length === 0 && !error ? (
        <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-brand-200 bg-white/60 px-6 py-14 text-center">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-100 text-brand-700">
            <InboxIcon className="h-7 w-7" />
          </span>
          <p className="font-semibold text-ink">Belum ada penimbangan</p>
          <p className="text-sm text-slate-500">Hasil yang Anda simpan dari halaman Timbang akan muncul di sini.</p>
        </div>
      ) : (
        <>
          {/* Tabel di layar lebar */}
          <div className={`hidden overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-brand-900/5 md:block ${loading ? 'opacity-60' : ''}`}>
            <table className="w-full text-sm">
              <thead className="bg-brand-50 text-left text-xs uppercase tracking-wide text-brand-800">
                <tr>
                  <th className="px-4 py-3 font-semibold">No</th>
                  <th className="px-4 py-3 font-semibold">Waktu</th>
                  <th className="px-4 py-3 font-semibold">Berat</th>
                  <th className="px-4 py-3 font-semibold">Setara (kg)</th>
                  <th className="px-4 py-3 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((item, index) => (
                  <tr key={item.id} className="transition hover:bg-brand-50/60">
                    <td className="px-4 py-3 text-slate-500">{page * PAGE_SIZE + index + 1}</td>
                    <td className="px-4 py-3">{formatDateTime(item.weighedAt)}</td>
                    <td className="px-4 py-3">
                      <span className="mr-2 text-base font-bold tabular-nums">{formatNumber(item.weightValue)}</span>
                      <UnitChip unit={item.unit} />
                    </td>
                    <td className="px-4 py-3 tabular-nums text-slate-600">{gramsToKg(item.weightGrams)}</td>
                    <td className="px-4 py-3 text-right">
                      <button onClick={() => setSelected(item)} className="rounded-lg px-3 py-1.5 font-medium text-brand-700 hover:bg-brand-100">
                        Detail
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Kartu di layar kecil */}
          <ul className={`space-y-2 md:hidden ${loading ? 'opacity-60' : ''}`}>
            {items.map((item) => (
              <li key={item.id}>
                <button
                  onClick={() => setSelected(item)}
                  className="flex w-full items-center justify-between rounded-2xl bg-white p-4 text-left shadow-card ring-1 ring-brand-900/5 transition active:scale-[0.99]"
                >
                  <span>
                    <span className="flex items-center gap-2">
                      <span className="text-xl font-extrabold tabular-nums text-ink">{formatNumber(item.weightValue)}</span>
                      <UnitChip unit={item.unit} />
                    </span>
                    <span className="mt-0.5 block text-xs text-slate-500">{formatDateTime(item.weighedAt)}</span>
                  </span>
                  <span className="text-right text-xs text-slate-500">
                    <span className="block text-sm font-semibold tabular-nums text-brand-800">{gramsToKg(item.weightGrams)} kg</span>
                    setara
                  </span>
                </button>
              </li>
            ))}
          </ul>

          <div className="flex items-center justify-between text-sm text-slate-600">
            <span>
              Halaman {totalPages === 0 ? 0 : page + 1} dari {totalPages}
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => setPage((p) => Math.max(p - 1, 0))}
                disabled={page === 0 || loading}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 font-medium hover:bg-slate-50 disabled:opacity-50"
              >
                Sebelumnya
              </button>
              <button
                onClick={() => setPage((p) => p + 1)}
                disabled={page + 1 >= totalPages || loading}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 font-medium hover:bg-slate-50 disabled:opacity-50"
              >
                Berikutnya
              </button>
            </div>
          </div>
        </>
      )}

      {selected && (
        <WeighingDetailModal item={selected} onClose={() => setSelected(null)} onDeleted={handleDeleted} />
      )}
    </div>
  )
}