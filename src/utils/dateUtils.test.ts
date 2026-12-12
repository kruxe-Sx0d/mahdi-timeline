import { describe, expect, it } from 'vitest'

import type { HistoricalEvent } from '../types/event'
import type { Period } from '../types/period'
import {
  eventYearRange,
  formatDate,
  groupEventsByPeriod,
  sortEvents,
  toPersianDigits,
} from './dateUtils'

function makeEvent(overrides: Partial<HistoricalEvent>): HistoricalEvent {
  return {
    id: 'event',
    title: 'رویداد',
    period: 'p1',
    category: 'doctrine',
    dates: {
      hijri: '۲۶۰ ق',
      gregorian: '۸۷۴ م',
      sortYear: 874,
      precision: 'year',
      alternatives: [],
    },
    dateReliability: 'exact',
    confidence: 'well-documented',
    verificationStatus: 'verified',
    summary: 'خلاصه',
    description: 'توضیح',
    relatedPeople: [],
    relatedLocations: [],
    sourceIds: ['s1'],
    ...overrides,
  }
}

const periodA: Period = {
  id: 'p1',
  title: 'دوره نخست',
  englishTitle: 'First',
  hijriRange: '۱',
  gregorianRange: '۱',
  startYear: 600,
  endYear: 900,
  summary: '',
  order: 1,
}

const periodB: Period = { ...periodA, id: 'p2', title: 'دوره دوم', order: 2, startYear: 900, endYear: 1200 }

describe('sortEvents', () => {
  it('orders by sortYear', () => {
    const a = makeEvent({ id: 'a', dates: { ...makeEvent({}).dates, sortYear: 1000 } })
    const b = makeEvent({ id: 'b', dates: { ...makeEvent({}).dates, sortYear: 800 } })
    expect(sortEvents([a, b]).map((event) => event.id)).toEqual(['b', 'a'])
  })

  it('places events without a sorting year last instead of guessing', () => {
    const dated = makeEvent({ id: 'dated' })
    const undated = makeEvent({
      id: 'undated',
      dates: {
        hijri: null,
        gregorian: null,
        sortYear: null,
        precision: 'unknown',
        alternatives: [],
      },
      dateReliability: 'unknown',
      confidence: 'uncertain',
    })
    expect(sortEvents([undated, dated]).map((event) => event.id)).toEqual(['dated', 'undated'])
  })
})

describe('formatDate', () => {
  it('shows both calendars', () => {
    expect(formatDate(makeEvent({}).dates)).toBe('۲۶۰ ق / ۸۷۴ م')
  })

  it('handles unknown dates without crashing', () => {
    expect(
      formatDate({ hijri: null, gregorian: null, sortYear: null, precision: 'unknown', alternatives: [] }),
    ).toBe('تاریخ نامشخص')
  })
})

describe('groupEventsByPeriod', () => {
  it('keeps period order and skips undated events', () => {
    const events = [
      makeEvent({ id: 'late', period: 'p2' }),
      makeEvent({ id: 'early', period: 'p1' }),
      makeEvent({
        id: 'undated',
        period: 'p1',
        dates: { hijri: null, gregorian: null, sortYear: null, precision: 'unknown', alternatives: [] },
      }),
    ]
    const groups = groupEventsByPeriod(events, [periodB, periodA])
    expect(groups.map((group) => group.period.id)).toEqual(['p1', 'p2'])
    expect(groups[0].events.map((event) => event.id)).toEqual(['early'])
  })
})

describe('eventYearRange', () => {
  it('uses the years of the events, not the period boundaries', () => {
    const list = [
      makeEvent({ id: 'a', dates: { ...makeEvent({}).dates, sortYear: 963 } }),
      makeEvent({ id: 'b', dates: { ...makeEvent({}).dates, sortYear: 686 } }),
      makeEvent({ id: 'c', dates: { ...makeEvent({}).dates, sortYear: 1699 } }),
    ]
    // periodA spans 600–900 and periodB 900–1200; neither is used here.
    expect(eventYearRange(list)).toEqual({ first: 686, last: 1699 })
  })

  it('ignores events without a sorting year', () => {
    const undated = makeEvent({
      id: 'u',
      dates: { hijri: null, gregorian: null, sortYear: null, precision: 'unknown', alternatives: [] },
    })
    expect(eventYearRange([undated])).toBeNull()
  })
})

describe('toPersianDigits', () => {
  it('converts Latin digits', () => {
    expect(toPersianDigits(874)).toBe('۸۷۴')
    expect(toPersianDigits('260-329')).toBe('۲۶۰-۳۲۹')
  })
})
