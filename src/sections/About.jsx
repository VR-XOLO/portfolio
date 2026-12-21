import AnimatedContent from '../components/reactbits/AnimatedContent/AnimatedContent'
import SpotlightCard from '../components/reactbits/SpotlightCard/SpotlightCard'
import GradientText from '../components/reactbits/GradientText/GradientText'
import LogoLoop from '../components/reactbits/LogoLoop/LogoLoop'
import { ABOUT, PROFILE } from '../config'
import { Section, Heading } from './ui'

const stackLogos = ABOUT.dailyStack.map((t) => ({ node: <span className="loop-pill">{t}</span>, title: t }))

// Wrap the key terms of a paragraph in <mark> so the eye can skim it.
const termRe = new RegExp(`(${ABOUT.highlight.map((t) => t.replace(/[.+]/g, '\\$&')).join('|')})`, 'g')
const emphasize = (text) => text.split(termRe).map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part))

export default function About() {
  return (
    <Section id="about" align="right" index="01" className="about">
      <Heading title={ABOUT.title} lead={ABOUT.lead} />

      <AnimatedContent distance={40} blur={8}>
        <div className="strongest">
          <div className="strongest-main">
            <span className="kicker">{ABOUT.strongest.label}</span>
            <GradientText colors={['#818cf8', '#38bdf8', '#c084fc', '#818cf8']} animationSpeed={6} className="strongest-value">
              {ABOUT.strongest.value}
            </GradientText>
            <span className="muted">{ABOUT.strongest.note}</span>
          </div>
          <ul className="strongest-chips">
            {ABOUT.strongest.chips.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
      </AnimatedContent>

      <AnimatedContent distance={50} className="prose">
        <p className="prose-lead">{emphasize(ABOUT.paragraphs[0])}</p>
        <p>{emphasize(ABOUT.paragraphs[1])}</p>
      </AnimatedContent>

      <AnimatedContent distance={50} className="focus-row">
        {ABOUT.focus.map((f, i) => (
          <div key={f.label} className="focus-item">
            <span className="focus-num">0{i + 1}</span>
            <strong>{f.label}</strong>
            <span className="muted">{f.text}</span>
          </div>
        ))}
      </AnimatedContent>

      <AnimatedContent distance={60} stagger={0.12} className="mini-cards">
        {ABOUT.cards.map((c) => (
          <SpotlightCard key={c.title} className="panel" spotlightColor="#818cf8" intensity={0.18}>
            <div className="panel-top">
              <span className="kicker">{c.kicker}</span>
              {c.badge && <span className="live">{c.badge}</span>}
            </div>
            <h3>{c.title}</h3>
            <p className="muted">{c.sub}</p>
            <p className="meta">{c.meta}</p>
          </SpotlightCard>
        ))}
      </AnimatedContent>

      <div className="loop-wrap">
        <span className="kicker">Daily stack · based in {PROFILE.location}</span>
        <LogoLoop logos={stackLogos} speed={45} gap={10} logoHeight={30} pauseOnHover fadeOut fadeOutWidth={0.15} ariaLabel="Daily tech stack" />
      </div>
    </Section>
  )
}
