/**
 * One licensed photograph in the archive. Every image used by the site has an
 * entry here with its creator, license and the archive page it came from.
 */
export interface ImageCredit {
  id: string
  /** Local path under public/, e.g. /images/samarra-great-mosque.webp */
  file: string
  /** Original file title in the source archive. */
  title: string
  /** Photographer, institution or "نامشخص" when the archive gives no name. */
  creator: string
  license: string
  licenseUrl?: string | null
  /** Short status note for newly added files (e.g. "unchecked"). */
  licenseStatus?: string
  /** Page where the license and author were checked. */
  sourceUrl: string
  date?: string | null
  alt: string
  caption: string
  /** True only when the file page itself was opened and read. */
  licenseVerified: boolean
  bytes?: number
}
