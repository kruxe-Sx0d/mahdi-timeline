import type { SourceType, VerificationStatus } from './common'

export interface Source {
  id: string
  title: string
  /** Author, editor or corporate author. */
  author: string
  type: SourceType
  /** Edition, publisher and date as verified. */
  publication?: string
  /** Only URLs that were opened and checked are stored here. */
  url?: string | null
  verificationStatus: VerificationStatus
  /** Persian note on what the source covers in this project. */
  scope: string
  /** Persian note explaining how the bibliographic data was checked. */
  verificationNote?: string
}
