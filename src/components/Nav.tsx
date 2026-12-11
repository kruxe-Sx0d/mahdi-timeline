import { Menu, Moon, Sun, X } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink } from 'react-router'

import { cx } from '../lib/cx'
import { useTheme } from '../lib/useTheme'
import { Container } from './Container'

const links = [
  { to: '/', label: 'خانه', end: true },
  { to: '/learn', label: 'آشنایی', end: false },
  { to: '/timeline', label: 'گاه‌شمار', end: false },
  { to: '/map', label: 'نقشه', end: false },
  { to: '/facts', label: 'دانستنی‌ها', end: false },
  { to: '/glossary', label: 'واژه‌نامه', end: false },
  { to: '/sources', label: 'منابع', end: false },
  { to: '/about', label: 'درباره', end: false },
]

function Brand() {
  return (
    <Link to="/" className="group flex items-center gap-3 rounded-sm">
      <span
        aria-hidden
        className="relative flex size-9 shrink-0 items-center justify-center rounded-full border border-gold/60"
      >
        <span className="absolute inset-x-0 top-1/2 h-px bg-gold opacity-40" />
        <span className="size-2 rounded-full bg-gold" />
      </span>
      <span className="flex flex-col gap-0.5 leading-tight">
        <span className="text-base font-bold text-ink">گاه‌شمار مهدویت</span>
        <span className="numeric font-latin text-2xs tracking-[0.22em] text-subtle uppercase">
          Mahdi Timeline
        </span>
      </span>
    </Link>
  )
}

export function Nav() {
  const { theme, toggleTheme } = useTheme()
  const [open, setOpen] = useState(false)

  return (
    <header className="glass sticky top-0 z-50 rounded-none border-x-0 border-t-0 border-b border-line/60">
      <Container className="flex h-16 items-center justify-between gap-3">
        <Brand />

        <nav aria-label="ناوبری اصلی" className="hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                cx(
                  'rounded-sm px-3 py-2 text-sm transition-colors',
                  isActive
                    ? 'bg-surface-2 font-medium text-accent-strong'
                    : 'text-muted hover:bg-surface-2 hover:text-ink',
                )
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={toggleTheme}
            className="flex size-10 items-center justify-center rounded-sm text-muted transition-colors hover:bg-surface-2 hover:text-ink"
            aria-label={theme === 'dark' ? 'تغییر به پوسته روشن' : 'تغییر به پوسته تاریک'}
            title={theme === 'dark' ? 'پوسته روشن' : 'پوسته تاریک'}
          >
            {theme === 'dark' ? <Sun className="size-5" aria-hidden /> : <Moon className="size-5" aria-hidden />}
          </button>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            className="flex size-10 items-center justify-center rounded-sm text-muted transition-colors hover:bg-surface-2 hover:text-ink md:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'بستن منو' : 'گشودن منو'}
          >
            {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
          </button>
        </div>
      </Container>

      <span
        aria-hidden
        className="block h-px w-full bg-gradient-to-l from-transparent via-gold/40 to-transparent"
      />

      {open && (
        <div id="mobile-nav" className="border-t border-line/60 bg-page/90 backdrop-blur-xl md:hidden">
          <Container className="py-3">
            <nav aria-label="ناوبری موبایل" className="flex flex-col">
              {links.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    cx(
                      'rounded-sm px-3 py-3 text-base',
                      isActive ? 'bg-surface-2 font-medium text-accent-strong' : 'text-ink-2 hover:bg-surface-2',
                    )
                  }
                >
                  {link.label}
                </NavLink>
              ))}
            </nav>
          </Container>
        </div>
      )}
    </header>
  )
}
