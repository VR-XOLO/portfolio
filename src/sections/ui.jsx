import SplitText from '../components/reactbits/SplitText/SplitText'
import BlurText from '../components/reactbits/BlurText/BlurText'
import ShinyText from '../components/reactbits/ShinyText/ShinyText'

// A scroll section. `stop` (defaults to id) links it to an entry in STOPS,
// which decides where Gojo flies, his pose and his technique.
// align = which side the text sits on (Gojo takes the other side).
export function Section({ id, stop = id, align = 'left', index, className = '', children }) {
  return (
    <section id={id} data-stop={stop} className={`section align-${align} ${className}`}>
      {index && <span className="section-index" aria-hidden="true">{index}</span>}
      <div className="section-content">{children}</div>
    </section>
  )
}

export function Heading({ title, lead, align = 'left', as = 'h2' }) {
  const textAlign = align === 'center' ? 'center' : 'left'
  return (
    <header className="heading">
      <SplitText
        text={title}
        tag={as}
        className={as === 'h1' ? 'title' : 'title-md'}
        splitType="words"
        effect="rise"
        delay={60}
        duration={1}
        textAlign={textAlign}
        rootMargin="-60px"
      />
      {lead && <BlurText text={lead} className="lead" animateBy="words" delay={25} stepDuration={0.3} direction="bottom" />}
    </header>
  )
}

export function Tags({ items, small }) {
  return (
    <ul className={`tags${small ? ' tags-sm' : ''}`}>
      {items.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  )
}

export const scrollTo = (href) => (e) => {
  e?.preventDefault?.()
  window.__lenis?.scrollTo(href, { duration: 1.6, offset: -10 })
}
