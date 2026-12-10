import fs from 'node:fs'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

/**
 * Internal source-verification metadata must stay in the data layer. Visitors
 * should only see ordinary source attribution (title, author, publication, link).
 */
const PUBLIC_DIRS = ['src/pages', 'src/components']
const FORBIDDEN = [
  'needs_verification',
  'verificationStatus',
  'verificationNote',
  'verificationLabels',
  'نیازمند بازبینی',
  'تأیید نشده',
  'تایید نشده',
  'بازبینی‌نشده',
]

function collect(dir: string): string[] {
  return fs.readdirSync(dir).flatMap((entry) => {
    const full = path.join(dir, entry)
    return fs.statSync(full).isDirectory() ? collect(full) : [full]
  })
}

describe('public interface', () => {
  it('does not render internal verification labels or status fields', () => {
    const violations: string[] = []

    for (const dir of PUBLIC_DIRS) {
      for (const file of collect(dir)) {
        if (!/\.(tsx|ts)$/.test(file)) continue
        const text = fs.readFileSync(file, 'utf8')
        for (const token of FORBIDDEN) {
          if (text.includes(token)) violations.push(`${file}: ${token}`)
        }
      }
    }

    expect(violations).toEqual([])
  })
})
