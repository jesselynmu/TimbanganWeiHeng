import { useEffect, useRef, useState } from 'react'
import { buildCommand, type KnownUnit, type ScalePacket } from '../../ble/weiheng-protocol'
import { AlertIcon, BluetoothIcon, CheckCircleIcon, ResetIcon } from '../../components/Icons'
import Toast, { type ToastState } from '../../components/Toast'
import { useScale } from '../../hooks/useScale'
import { formatDateTime, formatWeight } from '../../utils/format'
import { checkSavable } from '../../utils/savable'
import { createWeighing, type Weighing } from '../../utils/weighingsApi'
import UnitSelector from './components/UnitSelector'
import WeightPanel from './components/WeightPanel'

/** Lama menunggu timbangan mengunci berat setelah perintah lock (ms). */
const LOCK_TIMEOUT_MS = 3000
const POLL_INTERVAL_MS = 100

const sleep = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms))

/** Ref yang selalu berisi nilai terbaru, agar proses async bisa membaca data timbangan terkini. */
function useLatest<T>(value: T) {
  const ref = useRef(value)
  useEffect(() => {
    ref.current = value
  }, [value])
  return ref
}

export default function TimbangPage() {
  const { supported, status, deviceName, packet, error, connect, disconnect, retry, sendCommand } = useScale()
  const packetRef = useLatest<ScalePacket | null>(packet)
  const [saving, setSaving] = useState(false)
  const [lastSaved, setLastSaved] = useState<Weighing | null>(null)
  const [toast, setToast] = useState<ToastState | null>(null)

  const connected = status === 'connected'
  const busy = status === 'connecting' || status === 'reconnecting'
  const canAct = connected && !saving
  const unitNotSavable = connected && packet !== null && !['kg', 'lb', 'oz'].includes(packet.unit)

  /** Menunggu sampai timbangan melaporkan berat terkunci. */
  async function waitForLocked(): Promise<ScalePacket> {
    const deadline = Date.now() + LOCK_TIMEOUT_MS
    while (Date.now() < deadline) {
      const current = packetRef.current
      if (current?.locked) return current
      await sleep(POLL_INTERVAL_MS)
    }
    throw new Error('Timbangan tidak mengunci. Pastikan berat sudah diam lalu coba lagi.')
  }

  /**
   * Alur simpan (sesuai dokumen pabrikan): jika berat belum terkunci, kirim perintah lock dulu,
   * tunggu terkunci, baru kirim ke server. Jika kita yang mengunci, buka kunci setelahnya
   * supaya timbangan siap untuk penimbangan berikutnya.
   */
  async function handleSave() {
    if (saving) return
    setSaving(true)
    let lockedByUs = false
    try {
      let current = packetRef.current
      if (!connected || !current) throw new Error('Timbangan belum terhubung')

      if (!current.locked) {
        // Cek lebih awal agar tidak mengunci timbangan untuk berat yang pasti ditolak.
        checkSavable(current)
        await sendCommand(buildCommand({ toggleLock: true }))
        lockedByUs = true
        current = await waitForLocked()
      }

      const reading = checkSavable(current)
      const saved = await createWeighing({
        weightValue: reading.value,
        unit: reading.unit,
        weighedAt: new Date().toISOString(),
        rawPacket: current.rawHex,
        batteryLevel: current.battery,
      })
      setLastSaved(saved)
      setToast({ kind: 'success', message: `Tersimpan: ${formatWeight(saved.weightValue, saved.unit)}` })
    } catch (err) {
      setToast({ kind: 'error', message: err instanceof Error ? err.message : 'Gagal menyimpan' })
    } finally {
      if (lockedByUs && packetRef.current?.locked) {
        await sendCommand(buildCommand({ toggleLock: true }))
      }
      setSaving(false)
    }
  }

  const headline = connected ? 'Timbangan terhubung' : busy ? 'Menyambung...' : 'Belum terhubung'
  const iconTone = connected
    ? 'bg-brand-100 text-brand-700'
    : busy
      ? 'bg-amber-100 text-amber-700'
      : 'bg-slate-100 text-slate-500'

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Toast toast={toast} onClose={() => setToast(null)} />

      {!supported && (
        <p role="alert" className="flex items-start gap-3 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-800 ring-1 ring-amber-200">
          <AlertIcon className="mt-0.5 h-5 w-5 shrink-0" />
          Browser ini tidak mendukung Web Bluetooth. Gunakan Chrome atau Edge (laptop atau Android) lewat
          HTTPS atau localhost.
        </p>
      )}
      {error && (
        <p role="alert" className="flex items-start gap-3 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-100">
          <AlertIcon className="mt-0.5 h-5 w-5 shrink-0" />
          {error}
        </p>
      )}

      <div className="flex items-center justify-between gap-3 rounded-2xl bg-white p-3 pl-4 shadow-card ring-1 ring-brand-900/5">
        <div className="flex items-center gap-3">
          <span className={`grid h-10 w-10 place-items-center rounded-xl ${iconTone}`}>
            <BluetoothIcon className="h-5 w-5" />
          </span>
          <div className="leading-tight">
            <p className="font-semibold text-ink">{headline}</p>
            <p className="text-sm text-slate-500">{connected && deviceName ? deviceName : 'WeiHeng BLE'}</p>
          </div>
        </div>
        {connected && (
          <button onClick={disconnect} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50">
            Putus
          </button>
        )}
        {status === 'disconnected' && deviceName && (
          <button onClick={retry} className="rounded-xl border border-brand-200 px-4 py-2 text-sm font-medium text-brand-700 hover:bg-brand-50">
            Sambung ulang
          </button>
        )}
      </div>

      <WeightPanel packet={packet} dimmed={!connected} />

      {unitNotSavable && (
        <p className="flex items-start gap-3 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-800 ring-1 ring-amber-200">
          <AlertIcon className="mt-0.5 h-5 w-5 shrink-0" />
          Satuan saat ini tidak bisa disimpan. Pilih kg, lb, atau oz.
        </p>
      )}

      {connected || busy ? (
        <>
          <UnitSelector
            current={packet?.unit ?? null}
            disabled={!canAct}
            onSelect={(unit: KnownUnit) => void sendCommand(buildCommand({ unit }))}
          />
          <div className="grid grid-cols-5 gap-3">
            <button
              onClick={() => void sendCommand(buildCommand({ tare: true }))}
              disabled={!canAct}
              className="col-span-2 flex items-center justify-center gap-2 rounded-2xl bg-white py-4 text-lg font-semibold text-brand-800 shadow-sm ring-1 ring-brand-900/10 transition hover:bg-brand-50 active:scale-[0.98] disabled:opacity-50"
            >
              <ResetIcon className="h-5 w-5" />
              Tare
            </button>
            <button
              onClick={() => void handleSave()}
              disabled={!canAct || !packet}
              className="col-span-3 flex items-center justify-center gap-2 rounded-2xl bg-brand-700 py-4 text-lg font-bold text-white shadow-lg shadow-brand-700/30 transition hover:bg-brand-600 active:scale-[0.98] disabled:opacity-50"
            >
              {saving ? (
                <>
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  Menyimpan...
                </>
              ) : (
                <>
                  <CheckCircleIcon className="h-5 w-5" />
                  Simpan Berat
                </>
              )}
            </button>
          </div>
        </>
      ) : (
        <div className="space-y-3 text-center">
          <button
            onClick={() => void connect()}
            disabled={!supported}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-700 py-4 text-lg font-bold text-white shadow-lg shadow-brand-700/30 transition hover:bg-brand-600 active:scale-[0.99] disabled:opacity-50"
          >
            <BluetoothIcon className="h-5 w-5" />
            Hubungkan Timbangan
          </button>
          <p className="text-sm text-slate-500">
            Nyalakan timbangan, dan pastikan aplikasi bawaannya tidak sedang terhubung.
          </p>
        </div>
      )}

      {lastSaved && (
        <div className="flex items-center gap-3 rounded-2xl bg-brand-50 px-4 py-3 ring-1 ring-brand-200">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-700 text-white">
            <CheckCircleIcon className="h-5 w-5" />
          </span>
          <p className="text-sm text-brand-900">
            Terakhir disimpan: <span className="font-bold">{formatWeight(lastSaved.weightValue, lastSaved.unit)}</span>
            <span className="block text-xs text-brand-700/80">{formatDateTime(lastSaved.weighedAt)}</span>
          </p>
        </div>
      )}
    </div>
  )
}