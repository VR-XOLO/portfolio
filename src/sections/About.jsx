import { ABOUT } from '../config'
import { Section, Heading } from './ui'

export default function About() {
  return (
    <Section id="about" align="right">
      <Heading title={ABOUT.title} lead={ABOUT.text} />
      <dl className="facts">
        {ABOUT.facts.map((f) => (
          <div key={f.label}>
            <dt>{f.label}</dt>
            <dd>
              <strong>{f.value}</strong>
              <span>{f.note}</span>
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  )
}
