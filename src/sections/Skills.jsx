import { useReducedMotion } from 'motion/react'
import ScrollVelocity from '../components/reactbits/ScrollVelocity/ScrollVelocity'
import { SKILLS, SKILL_GROUPS } from '../config'
import { Section, Heading } from './ui'

export default function Skills() {
  const still = useReducedMotion()
  return (
    <>
      {/* Stop "skills": Gojo inside Infinity while the stack streams past behind him */}
      <Section
        id="skills"
        align="center"
        backdrop={
          <div className="velocity" aria-hidden="true">
            <ScrollVelocity texts={SKILLS.rows} velocity={still ? 0 : 45} numCopies={4} fontSize="inherit" />
          </div>
        }
      >
        <Heading title={SKILLS.title} />
      </Section>

      {/* Stop "stack": Gojo steps aside and charges Blue */}
      <Section id="stack" align="right">
        <Heading title={SKILLS.stackTitle} lead={SKILLS.lead} />
        <div className="skill-groups">
          {SKILL_GROUPS.map((g) => (
            <div key={g.title} className="skill-group">
              <h3>{g.title}</h3>
              <p className="skill-items">{g.items.join(', ')}</p>
              <p className="skill-note">{g.description}</p>
            </div>
          ))}
        </div>
      </Section>
    </>
  )
}
