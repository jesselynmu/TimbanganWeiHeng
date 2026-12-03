import { describe, expect, it } from 'vitest'
import { formatNumber, formatWeight, gramsToKg } from '../format'

describe('formatNumber', () => {
  it('membuang nol di belakang', () => {
    expect(formatNumber(12.45)).toBe('12.45')
    expect(formatNumber(4000)).toBe('4000')
    expect(formatNumber(12.5)).toBe('12.5')
  })

  it('membulatkan sampah floating point', () => {
    expect(formatNumber(0.1 + 0.2)).toBe('0.3')
    expect(formatNumber(12.4500001)).toBe('12.45')
  })
})

describe('formatWeight', () => {
  it('menambahkan satuan', () => {
    expect(formatWeight(3.1, 'LB')).toBe('3.1 lb')
    expect(formatWeight(500, 'G')).toBe('500 g')
    expect(formatWeight(12.45, 'KG')).toBe('12.45 kg')
  })
})

describe('gramsToKg', () => {
  it('tanpa nol di belakang (titik = desimal, bukan ribuan)', () => {
    expect(gramsToKg(1300)).toBe('1.3')
    expect(gramsToKg(12450)).toBe('12.45')
    expect(gramsToKg(1406.136)).toBe('1.406')
    expect(gramsToKg(0)).toBe('0')
  })
})