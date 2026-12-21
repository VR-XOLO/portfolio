import { motion } from 'motion/react'
import SpotlightCard from '../components/reactbits/SpotlightCard/SpotlightCard'
import DecryptedText from '../components/reactbits/DecryptedText/DecryptedText'
import { AI_WORK } from '../config'
import { Section, Heading, Tags } from './ui'

function AiCard({ item, from }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: from * 80, rotateY: from * -18 }}
      whileInView={{ opacity: 1, x: 0, rotateY: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      style={{ '--c': item.color }}
    >
      <SpotlightCard className="panel ai-card" spotlightColor={item.color} intensity={0.22} shape="beam">
        <div className="panel-top">
          <span className="kicker">{item.kicker}</span>
        </div>
        <h3>
          <DecryptedText text={item.title} animateOn="view" sequential speed={30} encryptedClassName="enc" />
        </h3>
        <p className="muted">{item.desc}</p>
        <ul className="points">
          {item.points.map((p) => (
            <li key={p.slice(0, 20)}>{p}</li>
          ))}
        </ul>
        <Tags items={item.tags} small />
      </SpotlightCard>
    </motion.div>
  )
}

// Gojo stands in the middle column with the Domain Expansion behind him;
// the cards sit on either side.
export default function AiWork() {
  const [a, b, c] = AI_WORK.items
  return (
    <Section id="ai-work" align="center" index="05" className="ai">
      <Heading title={AI_WORK.title} lead={AI_WORK.lead} align="center" />
      <p className="domain-label" aria-hidden="true">
        <DecryptedText text="領域展開 · DOMAIN EXPANSION" animateOn="view" speed={45} maxIterations={14} />
      </p>
      <div className="ai-grid">
        <div className="ai-col">
          <AiCard item={a} from={-1} />
        </div>
        <div className="ai-gap" />
        <div className="ai-col">
          <AiCard item={b} from={1} />
          <AiCard item={c} from={1} />
        </div>
      </div>
    </Section>
  )
}
