import { useRef, useState } from 'react'
import { motion, useInView } from 'motion/react'
import ParticleText from '../components/reactbits/ParticleText/ParticleText'
import StarBorder from '../components/reactbits/StarBorder/StarBorder'
import Magnet from '../components/reactbits/Magnet/Magnet'
import SpotlightCard from '../components/reactbits/SpotlightCard/SpotlightCard'
import { CONTACT, PROFILE } from '../config'
import { Section, Heading } from './ui'

const links = [
  { label: 'Email', value: PROFILE.email, href: `mailto:${PROFILE.email}` },
  { label: 'GitHub', value: PROFILE.github.replace('https://', ''), href: PROFILE.github },
  { label: 'LinkedIn', value: PROFILE.linkedin.replace('https://www.', ''), href: PROFILE.linkedin },
]

// Big interactive particle headline: mounts when scrolled into view so the
// "gather" intro plays where you can see it. Hover pushes particles, click bursts them.
function ParticleHeadline() {
  const ref = useRef()
  const inView = useInView(ref, { once: true, margin: '0px 0px -20% 0px' })
  return (
    <div ref={ref} className="contact-particles">
      {inView && (
        <ParticleText
          text="LET'S TALK"
          color="#c7d2fe"
          highlightColor="#c084fc"
          fontSize="clamp(3.2rem, 10vw, 8rem)"
          fontFamily="'Space Grotesk', sans-serif"
          fontWeight={700}
          particleSize={2}
          density={4}
          intro="gather"
          repelRadius={110}
        />
      )}
    </div>
  )
}

export default function Contact() {
  const [topic, setTopic] = useState(CONTACT.topics[0])
  const [copied, setCopied] = useState(false)
  const mailto = `mailto:${PROFILE.email}?subject=${encodeURIComponent(topic)}`

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      /* clipboard blocked: the mailto button still works */
    }
  }

  return (
    <Section id="contact" align="center" index="06" className="contact">
      <ParticleHeadline />
      <Heading title={CONTACT.title} lead={CONTACT.lead} align="center" />
      <SpotlightCard className="panel contact-card" spotlightColor="#818cf8" intensity={0.16}>
        <div className="panel-top">
          <span className="kicker">Direct contact</span>
          <span className="live">Open to Opportunities</span>
        </div>
        <p className="muted">Select a topic to pre-fill your email subject, or copy my email address directly.</p>
        <div className="topics">
          {CONTACT.topics.map((t) => (
            <button key={t} className={t === topic ? 'on' : ''} onClick={() => setTopic(t)}>
              {t}
            </button>
          ))}
        </div>
        <div className="cta-row center">
          <StarBorder as="a" href={mailto} className="btn-primary" color="#c7d2fe" backgroundColor="#4f46e5" textColor="#ffffff" radius={999} glow={0.9} sparkle>
            Email {PROFILE.email}
          </StarBorder>
          <Magnet padding={50} magnetStrength={3}>
            <button className="btn-ghost" onClick={copy}>
              {copied ? '✓ Copied' : 'Copy Email'}
            </button>
          </Magnet>
          <a className="btn-ghost" href={PROFILE.resume} download>
            ⤓ Resume PDF
          </a>
        </div>
      </SpotlightCard>
      <motion.ul
        className="links"
        initial="hidden"
        whileInView="show"
        viewport={{ once: true }}
        variants={{ show: { transition: { staggerChildren: 0.1 } } }}
      >
        {links.map((l) => (
          <motion.li key={l.label} variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }}>
            <a href={l.href} target={l.label === 'Email' ? undefined : '_blank'} rel="noreferrer">
              <span className="kicker">{l.label}</span>
              <span>{l.value}</span>
            </a>
          </motion.li>
        ))}
      </motion.ul>
      <footer className="footer">© {new Date().getFullYear()} {PROFILE.name} · Built with React, Three.js, GSAP & React Bits</footer>
    </Section>
  )
}
