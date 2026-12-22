import { jumpTo } from '../three/rig'

// A scroll section. `stop` (defaults to id) links it to an entry in STOPS,
// which decides where Gojo flies, his pose and his technique.
// align = which side the text sits on (Gojo takes the other side).
// `backdrop` renders behind the 3D canvas, so Gojo stands in front of it.
export function Section({ id, stop = id, align = 'left', backdrop, children }) {
  return (
    <section id={id} data-stop={stop} className={`section align-${align}`}>
      {backdrop}
      <div className="section-content">{children}</div>
    </section>
  )
}

// Browsers may break a line after a hyphen; keep words like "full-stack" whole.
export const keepHyphens = (text) =>
  text.split(/(\S+-\S+)/).map((part, i) => (i % 2 ? <span key={i} className="nowrap">{part}</span> : part))

// The mark: a one-line S with a point of energy leaving its tip.
// Same drawing as public/logo.svg; the S takes the text colour.
export const Logo = () => (
  <svg className="logo" viewBox="13 3 41 58" aria-hidden="true">
    <path d="M40.5 14.2A12 12 0 1 0 30 32A12 12 0 1 1 19.5 49.8" fill="none" stroke="currentColor" strokeWidth="9" strokeLinecap="round" />
    <circle cx="48.5" cy="26.5" r="5" fill="#7dd3fc" />
  </svg>
)

export function Heading({ title, lead }) {
  return (
    <header className="heading">
      <h2 className="title">{keepHyphens(title)}</h2>
      {lead && <p className="lead">{keepHyphens(lead)}</p>}
    </header>
  )
}

export const scrollTo = (href) => (e) => {
  if (!window.__lenis) return // reduced motion: let the browser jump to the anchor
  if (e.metaKey || e.ctrlKey || e.shiftKey) return // open in a new tab
  const el = document.querySelector(href)
  if (!el) return
  e.preventDefault()
  // near sections are reached sooner than far ones; from the keyboard, at once
  const keyboard = e.detail === 0
  const screens = Math.abs(el.getBoundingClientRect().top) / window.innerHeight
  const duration = keyboard ? 0 : Math.min(1.2, 0.6 + screens * 0.08)
  jumpTo(href.slice(1), duration * 1000)
  window.__lenis.scrollTo(href, keyboard ? { immediate: true } : { duration })
  if (window.location.hash !== href) window.history.pushState(null, '', href)
  if (keyboard) {
    // the next Tab continues from the section, as with a normal anchor
    el.tabIndex = -1
    el.focus({ preventScroll: true })
  }
}
