import { useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import SpotlightCard from '../components/reactbits/SpotlightCard/SpotlightCard'
import GlareHover from '../components/reactbits/GlareHover/GlareHover'
import { PROJECTS, PROJECT_FILTERS } from '../config'
import { Section, Heading, Tags } from './ui'

function ProjectCard({ p }) {
  return (
    <motion.article
      layout
      className="project"
      style={{ '--c': p.color }}
      initial={{ opacity: 0, y: 40, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
      transition={{ type: 'spring', stiffness: 220, damping: 24 }}
    >
      <SpotlightCard className="panel project-card" spotlightColor={p.color} intensity={0.2}>
        <GlareHover background="transparent" borderRadius="14px" glareColor="#ffffff" glareOpacity={0.25} className="project-visual">
          <div className="visual">
            <span className="visual-badge">{p.badge}</span>
            <span className="visual-title">{p.title}</span>
          </div>
        </GlareHover>
        <div className="panel-top">
          <span className="kicker">{p.kind}</span>
        </div>
        <h3>{p.title}</h3>
        <p className="role">Role: {p.role}</p>
        <p className="muted">{p.desc}</p>
        <ul className="points">
          {p.points.map((x) => (
            <li key={x.slice(0, 20)}>{x}</li>
          ))}
        </ul>
        <Tags items={p.tags} small />
        <p className="note">{p.note}</p>
      </SpotlightCard>
    </motion.article>
  )
}

export default function Projects() {
  const [filter, setFilter] = useState('All')
  const list = PROJECTS.filter((p) => filter === 'All' || p.kind === filter)
  return (
    <Section id="projects" align="right" index="04" className="projects">
      <Heading
       
        title="Selected work & contributions"
        lead="Client builds, personal projects and AI automation work: filter to explore."
      />
      <div className="filters" role="tablist">
        {PROJECT_FILTERS.map((f) => (
          <button key={f} role="tab" aria-selected={filter === f} className={filter === f ? 'on' : ''} onClick={() => setFilter(f)}>
            {filter === f && <motion.span layoutId="filter-pill" className="filter-pill" />}
            <span>{f}</span>
          </button>
        ))}
      </div>
      <motion.div layout className="project-grid">
        <AnimatePresence mode="popLayout">
          {list.map((p) => (
            <ProjectCard key={p.title} p={p} />
          ))}
        </AnimatePresence>
      </motion.div>
    </Section>
  )
}
