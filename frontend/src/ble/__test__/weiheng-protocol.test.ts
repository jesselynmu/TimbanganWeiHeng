import { describe, expect, it } from 'vitest'
import { buildCommand, formatHex, parsePacket, toApiUnit } from '../weiheng-protocol'

const bytes = (...values: number[]) => new Uint8Array(values)

describe('parsePacket', () => {
  it('contoh dokumen 2: 00 0F A0 02 24 = 40.00 kg', () => {
    const p = parsePacket(bytes(0x00, 0x0f, 0xa0, 0x02, 0x24))
    expect(p.unit).toBe('kg')
    expect(p.display).toBe('40.00')
    expect(p.value).toBe(40)
    expect(p.decimals).toBe(2)
    expect(p.battery).toBe(4)
    expect(p.locked).toBe(false)
    expect(p.rawHex).toBe('000FA00224')
  })

  it('contoh dokumen 1: 00 0F 64 06 14 = 15:10.0 catty (dua bagian)', () => {
    const p = parsePacket(bytes(0x00, 0x0f, 0x64, 0x06, 0x14))
    expect(p.unit).toBe('tl')
    expect(p.twoPart).toEqual({ major: 15, minorText: '10.0' })
    expect(p.display).toBe('15:10.0')
    expect(p.value).toBeNull()
  })

  it('angka kecil diberi nol di depan: 0.05', () => {
    expect(parsePacket(bytes(0x00, 0x00, 0x05, 0x02, 0x24)).display).toBe('0.05')
  })

  it('tanpa desimal', () => {
    const p = parsePacket(bytes(0x00, 0x00, 0x0a, 0x01, 0x04))
    expect(p.unit).toBe('g')
    expect(p.display).toBe('10')
    expect(p.value).toBe(10)
  })

  it('nol', () => {
    const p = parsePacket(bytes(0x00, 0x00, 0x00, 0x02, 0x24))
    expect(p.display).toBe('0.00')
    expect(p.value).toBe(0)
  })

  it('berat negatif (bit 4 byte 4)', () => {
    const p = parsePacket(bytes(0x00, 0x00, 0x64, 0x12, 0x24))
    expect(p.negative).toBe(true)
    expect(p.display).toBe('-1.00')
    expect(p.value).toBe(-1)
  })

  it('overload (bit 6) dan lock (bit 5) dan backlight (bit 7)', () => {
    const p = parsePacket(bytes(0x00, 0x00, 0x00, 0xe2, 0x24))
    expect(p.overload).toBe(true)
    expect(p.locked).toBe(true)
    expect(p.backlight).toBe(true)
  })

  it('unit lb memakai rumus tiga byte', () => {
    // 3.10 lb = 310 = 0x000136
    const p = parsePacket(bytes(0x00, 0x01, 0x36, 0x04, 0x24))
    expect(p.unit).toBe('lb')
    expect(p.display).toBe('3.10')
  })

  it('byte besar tidak meluap: 0xFFFFFF dengan 3 desimal', () => {
    expect(parsePacket(bytes(0xff, 0xff, 0xff, 0x02, 0x34)).display).toBe('16777.215')
  })

  it('unit tidak dikenal', () => {
    expect(parsePacket(bytes(0, 0, 1, 0x0f, 0x04)).unit).toBe('unknown')
  })

  it('panjang selain 5 byte ditolak', () => {
    expect(() => parsePacket(bytes(1, 2, 3, 4))).toThrow(RangeError)
    expect(() => parsePacket(bytes(1, 2, 3, 4, 5, 6))).toThrow(RangeError)
  })
})

describe('toApiUnit', () => {
  it('hanya g, kg, lb yang boleh disimpan', () => {
    expect(toApiUnit('oz')).toBe('OZ')
    expect(toApiUnit('g')).toBeNull()
    expect(toApiUnit('kg')).toBe('KG')
    expect(toApiUnit('lb')).toBe('LB')
    expect(toApiUnit('jin')).toBeNull()
    expect(toApiUnit('unknown')).toBeNull()
  })
})

describe('buildCommand', () => {
  it('sesuai contoh dokumen', () => {
    expect(buildCommand({ tare: true })).toBe(0x10)
    expect(buildCommand({ toggleLock: true })).toBe(0x20)
    expect(buildCommand({ nextUnit: true })).toBe(0x0f)
    expect(buildCommand({ tare: true, toggleLock: true })).toBe(0x30)
    expect(buildCommand({ tare: true, nextUnit: true })).toBe(0x1f)
  })

  it('set unit tertentu', () => {
    expect(buildCommand({ unit: 'g' })).toBe(0x01)
    expect(buildCommand({ unit: 'kg' })).toBe(0x02)
    expect(buildCommand({ unit: 'lb' })).toBe(0x04)
  })
})

describe('formatHex', () => {
  it('memberi spasi tiap byte', () => {
    expect(formatHex('0004DD0224')).toBe('00 04 DD 02 24')
  })
})