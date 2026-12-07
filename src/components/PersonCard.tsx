import type { DatedFact } from '../types/common'
import type { Person } from '../types/person'
import { formatDate, toPersianDigits } from '../utils/dateUtils'
import { Badge, VerificationBadge } from './Badge'

const dateLabels: Record<keyof Person['dates'], string> = {
  birth: 'زاده',
  death: 'درگذشت',
  deputyshipStart: 'آغاز نیابت',
  deputyshipEnd: 'پایان نیابت',
}

function DateRow({ label, fact }: { label: string; fact: DatedFact }) {
  return (
    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
      <dt className="text-2xs text-subtle">{label}</dt>
      <dd className="numeric text-xs text-ink-2">{formatDate(fact)}</dd>
      {fact.reliability !== 'exact' && (
        <span className="text-2xs text-unverified">
          {fact.reliability === 'disputed' ? 'مورد اختلاف' : fact.reliability === 'approximate' ? 'تقریبی' : 'نامشخص'}
        </span>
      )}
    </div>
  )
}

export function PersonCard({ person }: { person: Person }) {
  const entries = (Object.keys(dateLabels) as Array<keyof Person['dates']>)
    .map((key) => ({ key, fact: person.dates[key] }))
    .filter((entry): entry is { key: keyof Person['dates']; fact: DatedFact } => Boolean(entry.fact))

  return (
    <article className="rounded-lg border border-line bg-surface p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-ink">{person.name}</h3>
          <p className="mt-0.5 font-latin text-xs text-subtle" dir="ltr">
            {person.englishName}
          </p>
        </div>
        {person.verificationStatus === 'needs_verification' && (
          <VerificationBadge value={person.verificationStatus} />
        )}
      </div>

      <p className="mt-2 text-xs leading-relaxed text-gold-bright">{person.role}</p>

      {person.alternativeNames.length > 0 && (
        <p className="mt-2 text-2xs text-subtle">همچنین: {person.alternativeNames.join('، ')}</p>
      )}

      {entries.length > 0 && (
        <dl className="mt-3 space-y-1 border-y border-line py-2">
          {entries.map(({ key, fact }) => (
            <DateRow key={key} label={dateLabels[key]} fact={fact} />
          ))}
        </dl>
      )}

      <p className="mt-3 text-sm leading-loose text-muted">{person.biography}</p>

      {person.dates.birth?.alternatives && person.dates.birth.alternatives.length > 0 && (
        <div className="mt-3">
          <Badge tone="unverified">تاریخ تولد مورد اختلاف</Badge>
          <ul className="mt-2 space-y-1 text-2xs text-subtle">
            {person.dates.birth.alternatives.map((alternative) => (
              <li key={alternative.label}>
                {alternative.label}: <span className="numeric">{alternative.hijri ?? alternative.gregorian}</span>
                {alternative.hijri && alternative.gregorian ? (
                  <span className="numeric"> / {alternative.gregorian}</span>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      )}

      {person.dates.death?.alternatives && person.dates.death.alternatives.length > 0 && (
        <div className="mt-3">
          <Badge tone="unverified">تاریخ درگذشت مورد اختلاف</Badge>
          <ul className="mt-2 space-y-1 text-2xs text-subtle">
            {person.dates.death.alternatives.map((alternative) => (
              <li key={alternative.label}>
                {alternative.label}: <span className="numeric">{alternative.hijri ?? alternative.gregorian}</span>
                {alternative.hijri && alternative.gregorian ? (
                  <span className="numeric"> / {alternative.gregorian}</span>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="mt-3 text-2xs text-subtle">
        زندگینامه بر پایه <span className="numeric">{toPersianDigits(person.sourceIds.length)}</span> منبع
        پیوست نوشته شده است.
      </p>
    </article>
  )
}
