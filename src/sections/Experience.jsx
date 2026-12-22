import ElectricBorder from '../components/reactbits/ElectricBorder/ElectricBorder'
import { EXPERIENCE, EXPERIENCE_INTRO } from '../config'
import { Section, Heading } from './ui'

function Job({ job }) {
  return (
    <>
      <h3>{job.company}</h3>
      <p className="job-role">{job.role}, {job.period}</p>
      <p>{job.summary}</p>
      <ul className="points">
        {job.points.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
      <p className="built-with">Built with {job.tags.join(', ')}</p>
    </>
  )
}

// The current job is wrapped in live lightning, matching what Gojo throws at it.
export default function Experience() {
  return (
    <Section id="experience">
      <Heading title={EXPERIENCE_INTRO.title} lead={EXPERIENCE_INTRO.lead} />
      <ol className="jobs">
        {EXPERIENCE.map((job, i) => (
          <li key={job.company}>
            {i === 0 ? (
              <ElectricBorder className="job-current" color="#7dd3fc" speed={0.8} chaos={0.4} thickness={1.5} borderRadius={14} glow={0.5}>
                <div className="job-current-body"><Job job={job} /></div>
              </ElectricBorder>
            ) : (
              <Job job={job} />
            )}
          </li>
        ))}
      </ol>
    </Section>
  )
}
