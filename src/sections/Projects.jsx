import { useState } from 'react'
import { PROJECTS, PROJECT_FILTERS } from '../config'
import { Section, Heading } from './ui'

// One row per project. Opening a row shows its details; hovering a row makes
// Gojo turn and aim Hollow Purple at it (see the pointer handler in App.jsx).
function Project({ p, open, onToggle }) {
  const id = `project-${p.title.toLowerCase().replace(/\W+/g, '-')}`
  return (
    <li className={`project${open ? ' is-open' : ''}`}>
      <h3>
        <button aria-expanded={open} aria-controls={id} onClick={onToggle}>
          <span className="project-title">{p.title}</span>
          <span className="project-kind">{p.badge}</span>
        </button>
      </h3>
      <div id={id} className="project-body" inert={!open}>
        <div>
          <p className="project-desc">{p.desc}</p>
          <ul className="points">
            {p.points.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          <p className="built-with">{p.role}. Built with {p.tags.join(', ')}.</p>
          {p.note && <p className="note">{p.note}</p>}
          {(p.link || p.repo) && (
            <p className="project-link">
              {p.link && (
                <a href={p.link} target="_blank" rel="noreferrer" className="text-link" aria-label={`View ${p.title} live site (opens in a new tab)`}>
                  View live site
                </a>
              )}
              {p.repo && (
                <a href={p.repo} target="_blank" rel="noreferrer" className="text-link" aria-label={`View ${p.title} code on GitHub (opens in a new tab)`}>
                  View code
                </a>
              )}
            </p>
          )}
        </div>
      </div>
    </li>
  )
}

const matches = (p, f) => f === 'All' || [p.kind].flat().includes(f)

export default function Projects() {
  const [filter, setFilter] = useState('All')
  const [open, setOpen] = useState(PROJECTS[0].title)
  const list = PROJECTS.filter((p) => matches(p, filter))

  const choose = (f) => {
    setFilter(f)
    setOpen(PROJECTS.find((p) => matches(p, f))?.title)
  }

  return (
    <Section id="projects" align="right">
      <Heading title="Selected work and contributions" />
      <div className="choices" role="group" aria-label="Filter projects">
        {PROJECT_FILTERS.map((f) => (
          <button key={f} aria-pressed={filter === f} onClick={() => choose(f)}>{f}</button>
        ))}
      </div>
      <ul className="projects-list">
        {list.map((p) => (
          <Project key={p.title} p={p} open={open === p.title} onToggle={() => setOpen(open === p.title ? null : p.title)} />
        ))}
      </ul>
    </Section>
  )
}
