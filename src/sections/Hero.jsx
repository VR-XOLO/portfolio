import { PROFILE } from '../config'
import { Section, keepHyphens, scrollTo } from './ui'

export default function Hero() {
  return (
    <Section id="hero">
      <h1 className="hero-title">{keepHyphens(PROFILE.title)}</h1>
      <p className="lead">{PROFILE.intro}</p>
      <div className="actions">
        <a href="#projects" onClick={scrollTo('#projects')} className="btn">See my projects</a>
        <a href="#contact" onClick={scrollTo('#contact')} className="text-link">Contact me</a>
      </div>
    </Section>
  )
}
