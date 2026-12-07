import { describe, expect, it } from 'vitest'

import { matchesQuery, normalizeText, tokenizeQuery } from './searchUtils'

describe('normalizeText', () => {
  it('maps Arabic yeh and kaf to their Persian forms', () => {
    expect(normalizeText('علي')).toBe(normalizeText('علی'))
    expect(normalizeText('كتاب')).toBe(normalizeText('کتاب'))
    expect(normalizeText('الكافي')).toBe(normalizeText('الکافی'))
  })

  it('normalizes alef and ta marbuta variants for matching only', () => {
    expect(normalizeText('أحمد')).toBe('احمد')
    expect(normalizeText('إسلام')).toBe('اسلام')
    expect(normalizeText('آفتاب')).toBe('افتاب')
    expect(normalizeText('فاطمة')).toBe('فاطمه')
    expect(normalizeText('مُحَمَّد')).toBe('محمد')
  })

  it('treats Persian, Arabic-Indic and Latin digits as equivalent', () => {
    expect(normalizeText('۲۶۰')).toBe('260')
    expect(normalizeText('٢٦٠')).toBe('260')
    expect(normalizeText('260')).toBe('260')
    expect(normalizeText('۳۲۹ ق')).toBe('329 ق')
  })

  it('normalizes ZWNJ and ordinary spaces consistently', () => {
    expect(normalizeText('نمی‌کند')).toBe(normalizeText('نمی کند'))
    expect(normalizeText('  غیبت   صغری ')).toBe('غیبت صغری')
    expect(normalizeText('\u200c')).toBe('')
  })

  it('is case-insensitive for English text', () => {
    expect(normalizeText('Al-Kafi')).toBe('al-kafi')
    expect(normalizeText('KAMAL AL-DIN')).toBe(normalizeText('kamal al-din'))
  })

  it('strips diacritics and tatweel', () => {
    expect(normalizeText('الغيبـــة')).toBe('الغیبه')
    expect(normalizeText('الغَيْبَة')).toBe('الغیبه')
  })
})

describe('matchesQuery', () => {
  it('requires every token to match', () => {
    const haystack = 'غیبت صغری در سال ۲۶۰ ق / ۸۷۴ م آغاز شد'
    expect(matchesQuery(haystack, 'غیبت')).toBe(true)
    expect(matchesQuery(haystack, 'غیبت 260')).toBe(true)
    expect(matchesQuery(haystack, 'غیبت ۹۴۱')).toBe(false)
    expect(matchesQuery(haystack, 'occul')).toBe(false)
  })

  it('supports mixed Persian and English queries', () => {
    const haystack = 'Kulayni and الکافی'
    expect(matchesQuery(haystack, 'kulayni کافی')).toBe(true)
    expect(matchesQuery(haystack, 'الكافي')).toBe(true)
  })

  it('returns true for an empty query', () => {
    expect(matchesQuery('anything', '')).toBe(true)
    expect(tokenizeQuery('   ')).toEqual([])
  })
})
