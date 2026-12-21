import { motion } from 'motion/react'
import TextType from '../components/reactbits/TextType/TextType'
import StarBorder from '../components/reactbits/StarBorder/StarBorder'
import Magnet from '../components/reactbits/Magnet/Magnet'
import CountUp from '../components/reactbits/CountUp/CountUp'
import { PROFILE } from '../config'
import { Section, Heading, scrollTo } from './ui'

const rise = (d) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { delay: 2.1 + d, duration: 0.8, ease: [0.22, 1, 0.36, 1] },
})

export default function Hero() {
  return (
    <Section id="hero" className="hero">
      <motion.div className="badges" {...rise(0)}>
        <span className="badge">✦ {PROFILE.headline}</span>
        <span className="badge">⌖ {PROFILE.location}</span>
      </motion.div>
      <motion.div className="typing" {...rise(0.1)}>
        <TextType text={PROFILE.roles} prefix="> " prefixColor="#818cf8" typingSpeed={55} pauseDuration={1800} cursorCharacter="▍" initialDelay={2300} />
      </motion.div>
      <Heading as="h1" title={PROFILE.title} lead={PROFILE.intro} />
      <motion.div className="cta-row" {...rise(0.5)}>
        <StarBorder as="a" href="#projects" onClick={scrollTo('#projects')} className="btn-primary" color="#c7d2fe" backgroundColor="#4f46e5" textColor="#ffffff" radius={999} glow={0.9} sparkle>
          Explore Projects →
        </StarBorder>
        <Magnet padding={60} magnetStrength={3}>
          <a href="#contact" onClick={scrollTo('#contact')} className="btn-ghost">✉ Contact Me</a>
        </Magnet>
      </motion.div>
      <motion.dl className="stats" {...rise(0.7)}>
        {PROFILE.stats.map((s) => (
          <div key={s.label}>
            <dt>{s.label}</dt>
            <dd>{s.value != null ? <><CountUp to={s.value} duration={1.6} delay={2.6} />{s.suffix}</> : s.text}</dd>
          </div>
        ))}
      </motion.dl>
    </Section>
  )
}
