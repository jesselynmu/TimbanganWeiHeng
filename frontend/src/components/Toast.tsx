import { useEffect, useRef } from 'react'
import { AlertIcon, CheckCircleIcon } from './Icons'

export interface ToastState {
  kind: 'success' | 'error'
  message: string
}

/** Pesan singkat di atas layar, hilang sendiri setelah 4 detik. */
export default function Toast({ toast, onClose }: { toast: ToastState | null; onClose: () => void }) {
  // onClose disimpan di ref supaya timer tidak diulang setiap halaman dirender ulang
  // (halaman Timbang dirender ulang beberapa kali per detik oleh data timbangan).
  const closeRef = useRef(onClose)
  useEffect(() => {
    closeRef.current = onClose
  })

  useEffect(() => {
    if (!toast) return
    const id = window.setTimeout(() => closeRef.current(), 4000)
    return () => window.clearTimeout(id)
  }, [toast])

  if (!toast) return null
  const success = toast.kind === 'success'
  return (
    <div
      role="status"
      className={`animate-rise fixed inset-x-4 top-20 z-50 mx-auto flex max-w-sm items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-white shadow-xl ${
        success ? 'bg-brand-700' : 'bg-red-600'
      }`}
    >
      {success ? <CheckCircleIcon className="h-5 w-5 shrink-0" /> : <AlertIcon className="h-5 w-5 shrink-0" />}
      <span>{toast.message}</span>
    </div>
  )
}