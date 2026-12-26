import { AI_WORK } from '../config'
import { Section, Heading } from './ui'

function Item({ item }) {
  return (
    <article className="ai-item">
      <h3>{item.title}</h3>
      <p>{item.desc}</p>
      <ul className="points">
        {item.points.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
      <p className="built-with">{item.tags.join(', ')}</p>
    </article>
  )
}

// Gojo stands in the middle column in front of the Domain Expansion disc;
// the work sits on either side of him.
export default function AiWork() {
  const [a, b, c, d] = AI_WORK.items
  return (
    <Section id="ai-work" align="center">
      <Heading title={AI_WORK.title} lead={AI_WORK.lead} />
      <div className="ai-grid">
        <div>
          <Item item={a} />
          <Item item={b} />
        </div>
        <div className="ai-gap" />
        <div>
          <Item item={c} />
          <Item item={d} />
        </div>
      </div>
    </Section>
  )
}
