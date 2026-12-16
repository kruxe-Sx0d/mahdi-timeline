import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router'

import { Footer } from './components/Footer'
import { Nav } from './components/Nav'
import { Home } from './pages/Home'

/**
 * Educational pages are split out of the initial bundle so that the lesson text,
 * glossary and article bodies are only downloaded when the reader opens them.
 */
const LearnPage = lazy(() => import('./pages/LearnPage').then((m) => ({ default: m.LearnPage })))
const StepPage = lazy(() => import('./pages/StepPage').then((m) => ({ default: m.StepPage })))
const IranShiaPage = lazy(() =>
  import('./pages/IranShiaPage').then((m) => ({ default: m.IranShiaPage })),
)
const IranShiaLessonPage = lazy(() =>
  import('./pages/IranShiaLessonPage').then((m) => ({ default: m.IranShiaLessonPage })),
)
const MahdismIranPage = lazy(() =>
  import('./pages/MahdismIranPage').then((m) => ({ default: m.MahdismIranPage })),
)
const MahdismIranLessonPage = lazy(() =>
  import('./pages/MahdismIranLessonPage').then((m) => ({ default: m.MahdismIranLessonPage })),
)
const ArticlePage = lazy(() =>
  import('./pages/ArticlePage').then((m) => ({ default: m.ArticlePage })),
)
const GlossaryPage = lazy(() =>
  import('./pages/GlossaryPage').then((m) => ({ default: m.GlossaryPage })),
)
const FactsPage = lazy(() => import('./pages/FactsPage').then((m) => ({ default: m.FactsPage })))
const SourcesPage = lazy(() =>
  import('./pages/SourcesPage').then((m) => ({ default: m.SourcesPage })),
)
const About = lazy(() => import('./pages/About').then((m) => ({ default: m.About })))
const MapPage = lazy(() => import('./pages/MapPage').then((m) => ({ default: m.MapPage })))
const HorizonPage = lazy(() =>
  import('./pages/HorizonPage').then((m) => ({ default: m.HorizonPage })),
)
const HorizonArticlePage = lazy(() =>
  import('./pages/HorizonArticlePage').then((m) => ({ default: m.HorizonArticlePage })),
)

const TimelinePage = lazy(() =>
  import('./pages/TimelinePage').then((m) => ({ default: m.TimelinePage })),
)
const EventDetail = lazy(() =>
  import('./pages/EventDetail').then((m) => ({ default: m.EventDetail })),
)
const NotFound = lazy(() => import('./pages/NotFound').then((m) => ({ default: m.NotFound })))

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

function PageFallback() {
  return (
    <div className="flex min-h-[50svh] items-center justify-center px-6 py-20 text-sm text-muted">
      در حال بارگذاری…
    </div>
  )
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
          <Suspense fallback={<PageFallback />}>
            <Routes>
              <Route index element={<Home />} />
              <Route path="timeline" element={<TimelinePage />} />
              <Route path="timeline/:eventId" element={<EventDetail />} />
              <Route path="map" element={<MapPage />} />
              <Route path="learn" element={<LearnPage />} />
              <Route path="learn/steps/:stepId" element={<StepPage />} />
              <Route path="learn/iran-shia" element={<IranShiaPage />} />
              <Route path="learn/iran-shia/:lessonId" element={<IranShiaLessonPage />} />
              <Route path="learn/mahdism-iran" element={<MahdismIranPage />} />
              <Route path="learn/mahdism-iran/:lessonId" element={<MahdismIranLessonPage />} />
              <Route path="learn/:articleId" element={<ArticlePage />} />
              <Route path="glossary" element={<GlossaryPage />} />
              <Route path="facts" element={<FactsPage />} />
              <Route path="sources" element={<SourcesPage />} />
              <Route path="about" element={<About />} />
              <Route path="horizon" element={<HorizonPage />} />
              <Route path="horizon/:slug" element={<HorizonArticlePage />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  )
}
