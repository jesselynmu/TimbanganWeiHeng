/** Satu pintu untuk semua panggilan ke backend. */

const TOKEN_KEY = 'timbangan_token'

export const tokenStore = {
  get: (): string | null => sessionStorage.getItem(TOKEN_KEY),
  set: (token: string): void => sessionStorage.setItem(TOKEN_KEY, token),
  clear: (): void => sessionStorage.removeItem(TOKEN_KEY),
}

export type Role = 'ADMIN' | 'PETUGAS'

export interface UserInfo {
  id: number
  username: string
  fullName: string
  role: Role
}

export interface LoginResponse {
  token: string
  expiresAt: string
  user: UserInfo
}

/** Bentuk error seragam dari backend. */
export class ApiError extends Error {
  readonly status: number
  readonly errors: string[]

  constructor(status: number, message: string, errors: string[] = []) {
    super(message)
    this.status = status
    this.errors = errors
  }
}

/** Dipancarkan ketika server menjawab 401 saat sudah membawa token (sesi habis). */
export const AUTH_EXPIRED_EVENT = 'auth:expired'

/**
 * Memanggil endpoint backend dengan prefix /api dan token Bearer (jika ada).
 * @throws ApiError untuk semua jawaban non-2xx
 */
export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers)
  if (options.body) headers.set('Content-Type', 'application/json')

  const token = tokenStore.get()
  if (token) headers.set('Authorization', `Bearer ${token}`)

  const res = await fetch(`/api${path}`, { ...options, headers })

  if (!res.ok) {
    let message = 'Terjadi kesalahan'
    let errors: string[] = []
    try {
      const body = (await res.json()) as { message?: string; errors?: string[] }
      message = body.message ?? message
      errors = body.errors ?? []
    } catch {
      // body bukan JSON, pakai pesan default
    }
    if (res.status === 401 && token) {
      tokenStore.clear()
      window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT))
    }
    throw new ApiError(res.status, message, errors)
  }

  return res.status === 204 ? (undefined as T) : ((await res.json()) as T)
}