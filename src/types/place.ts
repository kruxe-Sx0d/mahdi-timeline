import type { VerificationStatus } from './common'

/**
 * How a coordinate relates to the historical place. `city-center` means the
 * modern city centre, not the exact ancient site; `approximate` means the
 * coordinate is a rough anchor for a site whose exact position is uncertain.
 */
export type CoordinatePrecision = 'exact' | 'approximate' | 'city-center' | 'region'

export interface PlaceGeography {
  latitude: number
  longitude: number
  precision: CoordinatePrecision
  verificationStatus: VerificationStatus
  /** Persian explanation of what the coordinate does and does not mark. */
  note?: string
  /** Bibliography entries that support the historical identification. */
  sourceRefs: string[]
  /** Where the numbers themselves came from; never displayed as a citation card. */
  coordinateSource: {
    name: string
    url: string
  }
}

export interface Place {
  id: string
  name: string
  englishName: string
  /** Older or contemporary form of the name, when the project records one. */
  historicalName?: string
  /** Present-day location in Persian, when it can be established. */
  modernName?: string
  description: string
  historicalRelevance: string
  sourceIds: string[]
  verificationStatus: VerificationStatus
  /** Coordinates live on the place record only, never on events. */
  geography?: PlaceGeography
}
