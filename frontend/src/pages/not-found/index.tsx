import { Link } from 'react-router-dom'
import { ScaleIcon } from '../../components/Icons'

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
      <span className="grid h-16 w-16 place-items-center rounded-2xl bg-brand-100 text-brand-700">
        <ScaleIcon className="h-8 w-8" />
      </span>
      <p className="text-2xl font-bold text-ink">Halaman tidak ditemukan</p>
      <p className="text-slate-500">Alamat yang Anda buka tidak ada.</p>
      <Link
        to="/timbang"
        className="rounded-xl bg-brand-700 px-6 py-3 font-semibold text-white shadow-lg shadow-brand-700/25 hover:bg-brand-600"
      >
        Kembali ke Timbang
      </Link>
    </div>
  )
}