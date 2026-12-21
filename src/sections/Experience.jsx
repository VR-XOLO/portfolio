import { motion } from 'motion/react'
import ElectricBorder from '../components/reactbits/ElectricBorder/ElectricBorder'
import SpotlightCard from '../components/reactbits/SpotlightCard/SpotlightCard'
import { EXPERIENCE } from '../config'
import { Section, Heading, Tags } from './ui'

function Job({ job }) {
  const body = (
    <SpotlightCard className="panel job" spotlightColor={job.current ? '#38bdf8' : '#818cf8'} intensity={0.16}>
      <div className="panel-top">
        <span className="kicker">{job.period}</span>
        {job.current && <span className="live">Current</span>}
      </div>
      <h3>{job.role}</h3>
      <p className="company">{job.company}</p>
      <p className="muted">{job.summary}</p>
      <ul className="points">
        {job.points.map((p) => (
          <li key={p.slice(0, 24)}>{p}</li>
        ))}
      </ul>
      <Tags items={job.tags} small />
    </SpotlightCard>
  )
  return (
    <motion.li
      className="timeline-item"
      initial={{ opacity: 0, x: -50, filter: 'blur(8px)' }}
      whileInView={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
    >
      <span className={`timeline-dot${job.current ? ' on' : ''}`} />
      {job.current ? (
        <ElectricBorder color="#7dd3fc" speed={0.8} chaos={0.4} thickness={1.5} borderRadius={20} glow={0.5}>
          {body}
        </ElectricBorder>
      ) : (
        body
      )}
    </motion.li>
  )
}

export default function Experience() {
  return (
    <Section id="experience" align="left" index="03">
      <Heading
       
        title="Professional timeline"
        lead="2+ years of professional software development experience building client applications, in-house full-stack services, and workflow automations."
      />
      <ol className="timeline">
        {EXPERIENCE.map((job) => (
          <Job key={job.company} job={job} />
        ))}
      </ol>
      <p className="muted small">Chandigarh, India · Remote & On-site</p>
    </Section>
  )
}
