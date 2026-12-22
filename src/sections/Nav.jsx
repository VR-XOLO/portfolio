import { useEffect, useState } from 'react'
import { NAV, PROFILE, STOPS } from '../config'
import { Logo, scrollTo } from './ui'
import { useStop } from '../three/rig'

// stops that belong to a nav item (e.g. the skills "stack" stop is part of Skills)
const NAV_FOR_STOP = { stack: 'skills' }

export default function Nav() {
  const active = STOPS[useStop()].id
  const activeHref = `#${NAV_FOR_STOP[active] ?? active}`
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const go = (href) => (e) => {
    setOpen(false)
    scrollTo(href)(e)
  }

  return (
    <header className="nav">
      <a href="#hero" className="brand" onClick={go('#hero')} aria-label={`${PROFILE.name}, back to top`}>
        <Logo />
        {PROFILE.name}
      </a>
      <button className="nav-toggle" aria-expanded={open} aria-controls="nav-links" onClick={() => setOpen((o) => !o)}>
        {open ? 'Close' : 'Menu'}
      </button>
      <nav id="nav-links" className={`nav-links${open ? ' is-open' : ''}`} aria-label="Primary navigation">
        {NAV.map((n) => (
          <a key={n.href} href={n.href} onClick={go(n.href)} aria-current={n.href === activeHref ? 'true' : undefined}>
            {n.label}
          </a>
        ))}
      </nav>
    </header>
  )
}
