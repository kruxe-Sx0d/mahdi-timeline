import type { Confidence, DatePrecision, DateReliability, HistoricalDate } from '../types/common'
import type { HistoricalEvent } from '../types/event'
import type { Period } from '../types/period'

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹']

/** Converts Latin digits to Persian digits for display. */
export function toPersianDigits(value: string | number): string {
  return String(value).replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)])
}

/** Formats a count with Persian digits and thousands separators. */
export function formatCount(value: number): string {
  return toPersianDigits(value.toLocaleString('en-US'))
}

export const precisionLabels: Record<DatePrecision, string> = {
  day: 'روز مشخص',
  month: 'ماه مشخص',
  year: 'سال مشخص',
  range: 'بازه زمانی',
  century: 'سده',
  unknown: 'تاریخ نامشخص',
}

export const reliabilityLabels: Record<DateReliability, string> = {
  exact: 'تاریخ دقیق',
  approximate: 'تاریخ تقریبی',
  disputed: 'تاریخ مورد اختلاف',
  unknown: 'تاریخ نامشخص',
}

export const confidenceLabels: Record<Confidence, string> = {
  'well-documented': 'خوب مستند',
  'traditionally-reported': 'روایت سنتی',
  disputed: 'رویداد مورد اختلاف',
  uncertain: 'نامطمئن',
}

/**
 * The date string shown on cards and detail pages. Never uses `sortYear`:
 * that value exists only for ordering.
 */
export function formatDate(date: HistoricalDate): string {
  if (date.precision === 'unknown' || (!date.hijri && !date.gregorian)) {
    return 'تاریخ نامشخص'
  }
  const parts = [date.hijri, date.gregorian].filter((part): part is string => Boolean(part))
  return parts.join(' / ')
}

export function formatHijri(date: HistoricalDate): string {
  return date.hijri ?? '—'
}

export function formatGregorian(date: HistoricalDate): string {
  return date.gregorian ?? '—'
}

/**
 * Chronological ordering by `dates.sortYear`. Events without a reliable
 * sorting year are returned last instead of being given a fake date.
 */
export function sortEvents(list: HistoricalEvent[]): HistoricalEvent[] {
  return [...list].sort((a, b) => {
    const yearA = a.dates.sortYear
    const yearB = b.dates.sortYear
    if (yearA === null && yearB === null) return a.title.localeCompare(b.title, 'fa')
    if (yearA === null) return 1
    if (yearB === null) return -1
    if (yearA !== yearB) return yearA - yearB
    const precisionRank: Record<string, number> = { day: 0, month: 1, year: 2, range: 3, century: 4, unknown: 5 }
    return precisionRank[a.dates.precision] - precisionRank[b.dates.precision]
  })
}

export function isUndated(event: HistoricalEvent): boolean {
  return event.dates.sortYear === null
}

/**
 * The earliest and latest `sortYear` actually carried by events. Period
 * boundaries are deliberately not used: they describe eras, not events.
 * Returns `null` when no event has a sorting year.
 */
export function eventYearRange(list: HistoricalEvent[]): { first: number; last: number } | null {
  const years = list
    .map((event) => event.dates.sortYear)
    .filter((year): year is number => year !== null)
  if (years.length === 0) return null
  return { first: Math.min(...years), last: Math.max(...years) }
}

export interface TimelineGroup {
  period: Period
  events: HistoricalEvent[]
}

/**
 * Groups chronologically sorted events by historical period, keeping the
 * period order from the dataset. Undated events are excluded and shown
 * separately by the timeline page.
 */
export function groupEventsByPeriod(
  list: HistoricalEvent[],
  periodList: Period[],
): TimelineGroup[] {
  const dated = sortEvents(list.filter((event) => !isUndated(event)))
  return [...periodList]
    .sort((a, b) => a.order - b.order)
    .map((period) => ({
      period,
      events: dated.filter((event) => event.period === period.id),
    }))
    .filter((group) => group.events.length > 0)
}

/** A short human range such as "۸۶۸ تا ۸۷۴ م" from the period dataset. */
export function periodRangeLabel(period: Period): string {
  return `${toPersianDigits(period.startYear)} تا ${toPersianDigits(period.endYear)} م`
}
