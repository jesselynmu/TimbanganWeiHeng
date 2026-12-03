import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useScale } from '../hooks/useScale'
import BleStatusChip from './BleStatusChip'
import { HistoryIcon, LogoutIcon, ScaleIcon } from './Icons'

const navClass = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition ${
    isActive ? 'bg-white/15 text-white' : 'text-brand-100/80 hover:bg-white/10 hover:text-white'
  }`

const tabClass = ({ isActive }: { isActive: boolean }) =>
  `flex flex-col items-center gap-1 py-2.5 text-xs font-medium transition ${
    isActive ? 'text-brand-700' : 'text-slate-500'
  }`

/** Kerangka halaman: navbar hijau, konten, footer, dan tab bawah di layar kecil. */
export default function Layout() {
  const { user, logout } = useAuth()
  const { status, deviceName } = useScale()
  const initial = user?.fullName?.trim().charAt(0).toUpperCase() || '?'

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 bg-gradient-to-r from-brand-800 to-brand-700 text-white shadow-md">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/10 ring-1 ring-white/20">
                <ScaleIcon className="h-5 w-5" />
              </span>
              <span className="text-lg font-bold tracking-tight">Timbangan</span>
            </div>
            <nav className="hidden gap-1 md:flex">
              <NavLink to="/timbang" className={navClass}>
                <ScaleIcon className="h-4 w-4" />
                Timbang
              </NavLink>
              <NavLink to="/riwayat" className={navClass}>
                <HistoryIcon className="h-4 w-4" />
                Riwayat
              </NavLink>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <BleStatusChip status={status} deviceName={deviceName} />
            <details className="relative">
              <summary className="flex cursor-pointer list-none items-center gap-2 rounded-full py-1 pl-1 pr-2 hover:bg-white/10 [&::-webkit-details-marker]:hidden">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-300 text-sm font-bold text-brand-950">
                  {initial}
                </span>
                <span className="hidden text-sm font-medium md:inline">{user?.fullName}</span>
              </summary>
              <div className="absolute right-0 z-10 mt-2 w-48 overflow-hidden rounded-2xl bg-white p-1.5 text-ink shadow-card ring-1 ring-brand-900/10">
                <p className="px-3 py-2 text-xs text-slate-500">
                  Masuk sebagai
                  <span className="block truncate text-sm font-semibold text-ink">{user?.username}</span>
                </p>
                <button
                  onClick={logout}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50"
                >
                  <LogoutIcon className="h-4 w-4" />
                  Keluar
                </button>
              </div>
            </details>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 pb-28 md:pb-8">
        <Outlet />
      </main>

      <footer className="hidden py-4 text-center text-xs text-slate-400 md:block">Timbangan BLE v1.0</footer>

      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-2 border-t border-brand-900/10 bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_rgba(0,32,13,0.06)] md:hidden">
        <NavLink to="/timbang" className={tabClass}>
          <ScaleIcon className="h-6 w-6" />
          Timbang
        </NavLink>
        <NavLink to="/riwayat" className={tabClass}>
          <HistoryIcon className="h-6 w-6" />
          Riwayat
        </NavLink>
      </nav>
    </div>
  )
}