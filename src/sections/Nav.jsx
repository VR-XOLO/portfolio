import { useEffect, useState } from 'react'
import { motion, AnimatePresence, useScroll, useSpring } from 'motion/react'
import { NAV, PROFILE, STOPS } from '../config'
import { scrollTo } from './ui'
import { useStop } from '../three/rig'

// stops that belong to a nav item (e.g. the skills "stack" stop is part of Skills)
const NAV_FOR_STOP = { stack: 'skills' }

// One floating glass bar: brand · links with a sliding highlight · CTA.
// It tightens up once you scroll, and collapses to a menu button on phones.
export default function Nav() {
  const active = STOPS[useStop()].id
  const activeHref = `#${NAV_FOR_STOP[active] ?? active}`
  const { scrollY, scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 })
  const [scrolled, setScrolled] = useState(false)
  const [hovered, setHovered] = useState(null)
  const [open, setOpen] = useState(false)

  useEffect(() => scrollY.on('change', (v) => setScrolled(v > 40)), [scrollY])

  const go = (href) => (e) => {
    setOpen(false)
    scrollTo(href)(e)
  }
  const highlight = hovered ?? activeHref

  return (
    <motion.header
      className={`nav ${scrolled ? 'is-scrolled' : ''}`}
      initial={{ y: -90, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 2.9, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="nav-bar">
        <a href="#hero" className="brand" onClick={go('#hero')} aria-label={`${PROFILE.name}, back to top`}>
          <span className="brand-mark">{PROFILE.initials}</span>
          <span className="brand-text">
            <span className="brand-name">{PROFILE.name}</span>
            <span className="brand-role">
              <i className="status-dot" /> Open to work
            </span>
          </span>
        </a>

        <nav className="nav-links" aria-label="Primary navigation" onMouseLeave={() => setHovered(null)}>
          {NAV.map((n) => (
            <a
              key={n.href}
              href={n.href}
              onClick={go(n.href)}
              onMouseEnter={() => setHovered(n.href)}
              className={n.href === activeHref ? 'is-active' : ''}
              aria-current={n.href === activeHref ? 'true' : undefined}
            >
              {n.href === highlight && <motion.span layoutId="nav-hl" className="nav-hl" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
              <span>{n.label}</span>
            </a>
          ))}
        </nav>

        <a href="#contact" className="nav-cta" onClick={go('#contact')}>
          Get in Touch <span aria-hidden="true">→</span>
        </a>

        <button className="nav-burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          <span className={open ? 'x' : ''} />
        </button>

        <motion.div className="progress" style={{ scaleX: progress }} />
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            className="nav-sheet"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.22 }}
          >
            {NAV.map((n, i) => (
              <motion.a key={n.href} href={n.href} onClick={go(n.href)} className={n.href === activeHref ? 'is-active' : ''} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 * i }}>
                <span className="sheet-num">0{i + 1}</span> {n.label}
              </motion.a>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </motion.header>
  )
}
