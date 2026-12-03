import { UNIT_LABEL, type KnownUnit, type UnitName } from '../../../ble/weiheng-protocol'

/** Satuan yang boleh dipilih dan disimpan di MVP. */
const OPTIONS: KnownUnit[] = ['kg', 'lb', 'oz']

interface Props {
  current: UnitName | null
  disabled: boolean
  onSelect: (unit: KnownUnit) => void
}

/** Pilihan satuan berbentuk segmented control. */
export default function UnitSelector({ current, disabled, onSelect }: Props) {
  return (
    <div role="group" aria-label="Satuan berat" className="grid grid-cols-3 gap-1 rounded-2xl bg-brand-900/5 p-1">
      {OPTIONS.map((unit) => {
        const active = current === unit
        return (
          <button
            key={unit}
            type="button"
            onClick={() => onSelect(unit)}
            disabled={disabled}
            aria-pressed={active}
            className={`rounded-xl py-3 text-lg font-semibold transition disabled:opacity-50 ${
              active ? 'bg-brand-700 text-white shadow-md' : 'text-brand-900/70 hover:bg-white'
            }`}
          >
            {UNIT_LABEL[unit]}
          </button>
        )
      })}
    </div>
  )
}