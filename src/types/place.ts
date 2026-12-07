import type { VerificationStatus } from './common'

export interface Place {
  id: string
  name: string
  englishName: string
  description: string
  historicalRelevance: string
  sourceIds: string[]
  verificationStatus: VerificationStatus
}
