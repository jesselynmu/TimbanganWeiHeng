import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { BluetoothIcon, EyeIcon, EyeOffIcon, HistoryIcon, ScaleIcon } from '../../components/Icons'
import { useAuth } from '../../hooks/useAuth'
import { ApiError } from '../../utils/api'

const FEATURES = [
  { icon: BluetoothIcon, text: 'Terhubung langsung lewat Bluetooth' },
  { icon: ScaleIcon, text: 'Satuan kg, lb, dan oz' },
  { icon: HistoryIcon, text: 'Riwayat tersimpan rapi' },
]

export default function LoginPage() {
  const { user, loading, login } = useAuth()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  if (!loading && user) return <Navigate to="/timbang" replace />

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      await login(username.trim(), password)
      navigate('/timbang', { replace: true })
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Tidak dapat terhubung ke server')
    } finally {
      setSubmitting(false)
    }
  }

  const inputClass =
    'mt-1.5 w-full rounded-xl border border-brand-200 bg-white px-4 py-3 text-base outline-none transition placeholder:text-slate-400 focus:border-brand-600 focus:ring-4 focus:ring-brand-600/15'

  return (
    <div className="grid min-h-screen md:grid-cols-2">
      {/* Panel merek, hanya di layar lebar */}
      <aside className="relative hidden overflow-hidden bg-gradient-to-br from-brand-700 via-brand-800 to-brand-950 p-12 text-white md:flex md:flex-col md:justify-between">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/5" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-white/5" />

        <div className="relative flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/10 ring-1 ring-white/20">
            <ScaleIcon className="h-6 w-6" />
          </span>
          <span className="text-xl font-bold tracking-tight">Timbangan</span>
        </div>

        <div className="relative">
          <h2 className="text-4xl font-extrabold leading-tight tracking-tight">
            Timbang ayam,
            <br />
            langsung tercatat.
          </h2>
          <ul className="mt-8 space-y-4">
            {FEATURES.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-brand-100">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/10">
                  <Icon className="h-4 w-4" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-sm text-brand-200/70">Timbangan WeiHeng BLE</p>
      </aside>

      <main className="flex flex-col items-center justify-center px-5 py-10">
        {/* Merek untuk layar kecil */}
        <div className="mb-8 flex flex-col items-center gap-3 md:hidden">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-700 text-white shadow-lg shadow-brand-700/30">
            <ScaleIcon className="h-7 w-7" />
          </span>
          <span className="text-2xl font-extrabold tracking-tight text-brand-900">Timbangan</span>
        </div>

        <form
          onSubmit={handleSubmit}
          className="animate-rise w-full max-w-sm space-y-5 rounded-3xl bg-white p-7 shadow-card ring-1 ring-brand-900/5"
        >
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-ink">Selamat datang</h1>
            <p className="mt-1 text-sm text-slate-500">Masuk untuk mulai menimbang.</p>
          </div>

          <label className="block text-sm font-medium text-slate-700">
            Username
            <input
              className={inputClass}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Masukkan username"
              autoComplete="username"
              autoFocus
              required
            />
          </label>

          <label className="block text-sm font-medium text-slate-700">
            Password
            <span className="relative block">
              <input
                type={showPassword ? 'text' : 'password'}
                className={`${inputClass} pr-12`}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan password"
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-slate-400 hover:text-brand-700"
              >
                {showPassword ? <EyeOffIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
              </button>
            </span>
          </label>

          {error && (
            <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-100">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-brand-700 py-3.5 text-base font-semibold text-white shadow-lg shadow-brand-700/25 transition hover:bg-brand-600 active:scale-[0.99] disabled:opacity-60"
          >
            {submitting ? 'Memproses...' : 'Masuk'}
          </button>
        </form>
      </main>
    </div>
  )
}