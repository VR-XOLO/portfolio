import RotatingText from '../components/reactbits/RotatingText/RotatingText'
import ScrollVelocity from '../components/reactbits/ScrollVelocity/ScrollVelocity'
import MagicBento from '../components/reactbits/MagicBento/MagicBento'
import { SKILLS, SKILL_GROUPS } from '../config'
import { Section, Heading, Tags } from './ui'

// MagicBento with custom card content (one card per skill group)
const bentoItems = SKILL_GROUPS.map((g) => ({
  id: g.title,
  colSpan: g.span[0],
  rowSpan: g.span[1],
  content: (
    <div className="bento-card">
      <div className="panel-top">
        <span className="kicker">{g.label}</span>
      </div>
      <h3>{g.title}</h3>
      <p className="muted">{g.description}</p>
      <Tags items={g.items} small />
    </div>
  ),
}))

export default function Skills() {
  return (
    <>
      {/* Stop "skills": Gojo centre stage, Infinity barrier, tech marquee */}
      <Section id="skills" align="center" index="02" className="skills-intro">
        <Heading title={SKILLS.title} align="center" />
        <div className="rotating-line">
          <RotatingText
            texts={SKILLS.rotating}
            mainClassName="rotating-pill"
            effect="flip"
            rotationInterval={2200}
            staggerDuration={0.02}
            splitBy="characters"
          />
          <span className="muted">· 2+ years shipping React UIs, APIs, payment flows and automations</span>
        </div>
        {/* React Bits Scroll Velocity: drifts on its own, speeds up / reverses with scroll */}
        <div className="velocity" aria-label="Tech stack">
          <ScrollVelocity
            texts={SKILLS.rows}
            velocity={40}
            numCopies={5}
            className="velocity-text"
            fontSize="inherit"
            fadeEdges
            outlineAlternate
            skewWithVelocity={3}
          />
        </div>
      </Section>

      {/* Stop "stack": Gojo steps aside and charges Blue while the map appears */}
      <Section id="stack" align="right" className="stack">
        <Heading title="Frontend first, full-stack ready" lead={SKILLS.lead} />
        <MagicBento
          items={bentoItems}
          columns={4}
          rowHeight={150}
          gap={12}
          theme="dark"
          glowColor="129, 140, 248"
          enableSpotlight
          enableBorderGlow
          clickEffect
          textAutoHide={false}
        />
      </Section>
    </>
  )
}
