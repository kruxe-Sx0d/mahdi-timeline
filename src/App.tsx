import { useEffect } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router'

import { Footer } from './components/Footer'
import { Nav } from './components/Nav'
import { About } from './pages/About'
import { ArticlePage } from './pages/ArticlePage'
import { EventDetail } from './pages/EventDetail'
import { FactsPage } from './pages/FactsPage'
import { GlossaryPage } from './pages/GlossaryPage'
import { Home } from './pages/Home'
import { LearnPage } from './pages/LearnPage'
import { NotFound } from './pages/NotFound'
import { SourcesPage } from './pages/SourcesPage'
import { TimelinePage } from './pages/TimelinePage'

function ScrollManager() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1))
      if (target) {
        target.scrollIntoView()
        return
      }
    }
    window.scrollTo({ top: 0 })
  }, [pathname, hash])
  return null
}

export function App() {
  return (
    <BrowserRouter>
      <ScrollManager />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-100 focus:rounded-sm focus:border focus:border-accent focus:bg-surface focus:px-4 focus:py-2 focus:text-sm focus:text-ink"
      >
        رفتن به محتوای اصلی
      </a>
      <div className="flex min-h-svh flex-col bg-page">
        <Nav />
        <main id="main" className="flex-1">
          <Routes>
            <Route index element={<Home />} />
            <Route path="timeline" element={<TimelinePage />} />
            <Route path="timeline/:eventId" element={<EventDetail />} />
            <Route path="learn" element={<LearnPage />} />
            <Route path="learn/:articleId" element={<ArticlePage />} />
            <Route path="glossary" element={<GlossaryPage />} />
            <Route path="facts" element={<FactsPage />} />
            <Route path="sources" element={<SourcesPage />} />
            <Route path="about" element={<About />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  )
}
