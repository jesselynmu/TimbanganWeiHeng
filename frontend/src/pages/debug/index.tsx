import { useState } from 'react'
import { buildCommand, formatHex, UNIT_LABEL } from '../../ble/weiheng-protocol'
import { useScale } from '../../hooks/useScale'

const COMMANDS = [
  { label: 'Tare', byte: buildCommand({ tare: true }) },
  { label: 'Lock / Unlock', byte: buildCommand({ toggleLock: true }) },
  { label: 'Unit berikutnya', byte: buildCommand({ nextUnit: true }) },
  { label: 'Set kg', byte: buildCommand({ unit: 'kg' }) },
  { label: 'Set g', byte: buildCommand({ unit: 'g' }) },
  { label: 'Set lb', byte: buildCommand({ unit: 'lb' }) },
]

const hexByte = (byte: number) => `0x${byte.toString(16).padStart(2, '0').toUpperCase()}`
const yesNo = (value: boolean) => (value ? 'ya' : 'tidak')

/**
 * Halaman bantu untuk menguji protokol dengan timbangan asli: paket mentah, hasil uraian,
 * pengiriman perintah, dan log koneksi. Dibuka lewat /debug.
 */
export default function DebugPage() {
  const { supported, status, deviceName, packet, packetCount, error, log, connect, disconnect, retry, sendCommand } =
    useScale()
  const [customHex, setCustomHex] = useState('')
  const [customError, setCustomError] = useState<string | null>(null)

  const connected = status === 'connected'
  const busy = status === 'connecting' || status === 'reconnecting'

  async function handleSendCustom() {
    const text = customHex.trim().replace(/^0x/i, '')
    if (!/^[0-9a-fA-F]{1,2}$/.test(text)) {
      setCustomError('Isi 1 byte hex, mis. 10 atau 0x10')
      return
    }
    setCustomError(null)
    await sendCommand(parseInt(text, 16))
  }

  const rows: [string, string][] = packet
    ? [
        ['Berat (layar)', `${packet.display} ${UNIT_LABEL[packet.unit]}`],
        ['Kode unit', `${packet.unitCode} (${packet.unit})`],
        ['Desimal', String(packet.decimals)],
        ['Lock / stabil', yesNo(packet.locked)],
        ['Negatif', yesNo(packet.negative)],
        ['Overload', yesNo(packet.overload)],
        ['Backlight', yesNo(packet.backlight)],
        ['Baterai (0-4 batang)', String(packet.battery)],
      ]
    : []

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-slate-900">Debug BLE</h1>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => void connect()}
            disabled={!supported || connected || busy}
            className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            Hubungkan
          </button>
          <button
            onClick={() => void connect({ acceptAll: true })}
            disabled={!supported || connected || busy}
            className="rounded-md border border-slate-300 px-4 py-2 text-sm text-slate-700 disabled:opacity-50"
          >
            Hubungkan (semua perangkat)
          </button>
          <button
            onClick={retry}
            disabled={status !== 'disconnected' || !deviceName}
            className="rounded-md border border-slate-300 px-4 py-2 text-sm text-slate-700 disabled:opacity-50"
          >
            Sambung ulang
          </button>
          <button
            onClick={disconnect}
            disabled={status === 'disconnected'}
            className="rounded-md border border-slate-300 px-4 py-2 text-sm text-slate-700 disabled:opacity-50"
          >
            Putus
          </button>
        </div>
      </div>

      {!supported && (
        <p role="alert" className="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-800">
          Browser ini tidak mendukung Web Bluetooth. Gunakan Chrome atau Edge (laptop atau Android) lewat
          HTTPS atau localhost.
        </p>
      )}
      {error && (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <p className="text-sm text-slate-500">
          Status: <span className="font-medium text-slate-900">{status}</span>
          {deviceName && <> · Perangkat: <span className="font-medium text-slate-900">{deviceName}</span></>}
          · Paket diterima: <span className="font-medium text-slate-900">{packetCount}</span>
        </p>
        <p className="mt-3 text-sm text-slate-500">Paket terakhir (hex)</p>
        <p className="font-mono text-2xl text-slate-900">{packet ? formatHex(packet.rawHex) : '-- -- -- -- --'}</p>

        {rows.length > 0 && (
          <table className="mt-4 w-full text-sm">
            <tbody>
              {rows.map(([name, value]) => (
                <tr key={name} className="border-t border-slate-100">
                  <td className="py-1.5 pr-4 text-slate-500">{name}</td>
                  <td className="py-1.5 font-medium text-slate-900">{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <p className="mb-3 text-sm font-medium text-slate-700">Kirim perintah (0xFFE2)</p>
        <div className="flex flex-wrap gap-2">
          {COMMANDS.map((c) => (
            <button
              key={c.label}
              onClick={() => void sendCommand(c.byte)}
              disabled={!connected}
              className="rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 disabled:opacity-50"
            >
              {c.label} ({hexByte(c.byte)})
            </button>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <input
            value={customHex}
            onChange={(e) => setCustomHex(e.target.value)}
            placeholder="Byte hex, mis. 1F"
            className="w-40 rounded-md border border-slate-300 px-3 py-2 font-mono text-sm"
          />
          <button
            onClick={() => void handleSendCustom()}
            disabled={!connected}
            className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            Kirim
          </button>
          {customError && <span className="text-sm text-red-600">{customError}</span>}
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <p className="mb-2 text-sm font-medium text-slate-700">Log</p>
        {log.length === 0 ? (
          <p className="text-sm text-slate-400">Belum ada aktivitas.</p>
        ) : (
          <ul className="max-h-64 space-y-1 overflow-auto font-mono text-xs text-slate-600">
            {log.map((line, i) => (
              <li key={`${i}-${line}`}>{line}</li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}