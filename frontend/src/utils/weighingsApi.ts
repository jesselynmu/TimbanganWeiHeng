import type { ApiUnit } from '../ble/weiheng-protocol'
import { apiFetch } from './api'

export interface WeighingRequest {
  weightValue: number
  unit: ApiUnit
  /** Waktu ISO-8601, mis. 2026-12-03T07:52:00.000Z */
  weighedAt: string
  /** 5 byte paket timbangan dalam hex tanpa spasi */
  rawPacket: string
  batteryLevel?: number
  batchLabel?: string
  note?: string
}

export interface Weighing {
  id: number
  weightValue: number
  unit: ApiUnit
  weightGrams: number
  batteryLevel: number | null
  rawPacket: string
  batchLabel: string | null
  note: string | null
  weighedAt: string
  createdAt: string
  userId: number
  recordedBy: string
}

export interface PageResponse<T> {
  items: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

export interface ListParams {
  page: number
  size?: number
  /** yyyy-MM-dd, inklusif */
  from?: string
  /** yyyy-MM-dd, inklusif */
  to?: string
}

export function createWeighing(request: WeighingRequest): Promise<Weighing> {
  return apiFetch<Weighing>('/weighings', { method: 'POST', body: JSON.stringify(request) })
}

export function listWeighings(params: ListParams): Promise<PageResponse<Weighing>> {
  const query = new URLSearchParams({ page: String(params.page), size: String(params.size ?? 20) })
  if (params.from) query.set('from', params.from)
  if (params.to) query.set('to', params.to)
  return apiFetch<PageResponse<Weighing>>(`/weighings?${query.toString()}`)
}

export function deleteWeighing(id: number): Promise<void> {
  return apiFetch<void>(`/weighings/${id}`, { method: 'DELETE' })
}