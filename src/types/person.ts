import type { DatedFact, VerificationStatus } from './common'

export interface PersonDates {
  birth?: DatedFact
  death?: DatedFact
  deputyshipStart?: DatedFact
  deputyshipEnd?: DatedFact
}

export interface Person {
  id: string
  name: string
  englishName: string
  alternativeNames: string[]
  role: string
  biography: string
  dates: PersonDates
  /** Optional; every referenced event must exist in events.json. */
  relatedEvents?: string[]
  sourceIds: string[]
  verificationStatus: VerificationStatus
}
