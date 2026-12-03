import { describe, expect, it } from 'vitest'
import { parsePacket } from '../../ble/weiheng-protocol'
import { checkSavable } from '../savable'

const packet = (...values: number[]) => parsePacket(new Uint8Array(values))

describe('checkSavable', () => {
  it('kg dengan berat positif boleh disimpan', () => {
    expect(checkSavable(packet(0x00, 0x0f, 0xa0, 0x02, 0x24))).toEqual({ value: 40, unit: 'KG' })
  })

    it('oz dan lb boleh disimpan', () => {
    expect(checkSavable(packet(0x00, 0x00, 0x0a, 0x05, 0x04))).toEqual({ value: 10, unit: 'OZ' })
    expect(checkSavable(packet(0x00, 0x01, 0x36, 0x04, 0x24))).toEqual({ value: 3.1, unit: 'LB' })
  })

  it('overload ditolak', () => {
    expect(() => checkSavable(packet(0x00, 0x00, 0x64, 0x42, 0x24))).toThrow(/overload/i)
  })

  it('unit selain g, kg, lb ditolak', () => {
    expect(() => checkSavable(packet(0x00, 0x00, 0x64, 0x03, 0x24))).toThrow(/tidak bisa disimpan/)
    expect(() => checkSavable(packet(0x00, 0x0f, 0x64, 0x06, 0x14))).toThrow(/tidak bisa disimpan/)
  })

  it('nol dan negatif ditolak', () => {
    expect(() => checkSavable(packet(0x00, 0x00, 0x00, 0x02, 0x24))).toThrow(/lebih dari 0/)
    expect(() => checkSavable(packet(0x00, 0x00, 0x64, 0x12, 0x24))).toThrow(/lebih dari 0/)
  })
})