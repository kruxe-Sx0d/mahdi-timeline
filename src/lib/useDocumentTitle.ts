import { useEffect } from 'react'

const SUFFIX = 'گاه‌شمار مهدویت'

/** Sets a page-specific title while keeping the project name. */
export function useDocumentTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} | ${SUFFIX}` : `${SUFFIX} | Mahdi Timeline`
  }, [title])
}
