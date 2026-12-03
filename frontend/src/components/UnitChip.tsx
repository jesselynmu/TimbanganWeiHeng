import type { ApiUnit } from '../ble/weiheng-protocol'
import { API_UNIT_LABEL } from '../utils/format'

const TONES: Record<ApiUnit, string> = {
  KG: 'bg-brand-100 text-brand-800',
  G: 'bg-amber-100 text-amber-800',
  LB: 'bg-sky-100 text-sky-800',
  OZ: 'bg-violet-100 text-violet-800',
};

/** Label satuan berwarna (kg hijau, g kuning, lb biru). */
export default function UnitChip({ unit }: { unit: ApiUnit }) {
  return (
    <span className={`inline-block rounded-md px-2 py-0.5 text-xs font-semibold ${TONES[unit]}`}>
      {API_UNIT_LABEL[unit]}
    </span>
  )
}