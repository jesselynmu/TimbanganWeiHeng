import { toApiUnit, UNIT_LABEL, type ApiUnit, type ScalePacket } from '../ble/weiheng-protocol'

export interface SavableReading {
  value: number
  unit: ApiUnit
}

/**
 * Memastikan pembacaan timbangan boleh disimpan.
 * @throws Error dengan pesan yang bisa langsung ditampilkan ke pengguna
 */
export function checkSavable(packet: ScalePacket): SavableReading {
  if (packet.overload) {
    throw new Error('Timbangan overload, kurangi beban')
  }
  const unit = toApiUnit(packet.unit)
  if (!unit) {
    throw new Error(`Satuan ${UNIT_LABEL[packet.unit]} tidak bisa disimpan. Ganti ke kg, lb, atau oz.`)
  }
  if (packet.value === null || packet.value <= 0) {
    throw new Error('Berat harus lebih dari 0')
  }
  return { value: packet.value, unit }
}