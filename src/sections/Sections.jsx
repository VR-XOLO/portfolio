import { useEffect, useState } from 'react'
import { motion, useScroll, useSpring, AnimatePresence } from 'framer-motion'
import { PROFILE, SKILLS, PROJECTS } from '../config'

// Framer Motion presets
const reveal = {
  hidden: { opacity: 0, y: 60, filter: 'blur(8px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] } },
}
const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.12 } } }
const inView = { initial: 'hidden', whileInView: 'show', viewport: { once: false, amount: 0.4 } }

function SplitWords({ text, className }) {
  return (
    <motion.span className={className} variants={stagger} style={{ display: 'inline-block' }}>
      {text.split(' ').map((w, i) => (
        <span key={i} className="word-mask">
          <motion.span
            style={{ display: 'inline-block' }}
            variants={{
              hidden: { y: '110%', rotate: 6 },
              show: { y: '0%', rotate: 0, transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] } },
            }}
          >
            {w}&nbsp;
          </motion.span>
        </span>
      ))}
    </motion.span>
  )
}

function Section({ id, bg, align = 'left', index, children }) {
  return (
    <section id={id} data-bg={bg} className={`section align-${align}`}>
      <span className="section-index" aria-hidden>{index}</span>
      <motion.div className="section-content" variants={stagger} {...inView}>
        {children}
      </motion.div>
    </section>
  )
}

export function Loader() {
  const [done, setDone] = useState(false)
  const [n, setN] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setN((v) => (v >= 100 ? 100 : v + 4)), 40)
    const t = setTimeout(() => setDone(true), 1400)
    return () => (clearInterval(id), clearTimeout(t))
  }, [])
  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          className="loader"
          exit={{ clipPath: 'inset(0 0 100% 0)', transition: { duration: 0.9, ease: [0.76, 0, 0.24, 1] } }}
        >
          <motion.p initial={{ opacity: 0, letterSpacing: '0.1em' }} animate={{ opacity: 1, letterSpacing: '0.5em' }} transition={{ duration: 1.2 }}>
            EXPANDING DOMAIN
          </motion.p>
          <span className="loader-count">{n}%</span>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function Nav() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30 })
  const go = (id) => (e) => {
    e.preventDefault()
    window.__lenis?.scrollTo(`#${id}`, { duration: 1.6 })
  }
  return (
    <motion.header className="nav" initial={{ y: -80 }} animate={{ y: 0 }} transition={{ delay: 1.6, duration: 0.8 }}>
      <a href="#hero" onClick={go('hero')} className="logo">{PROFILE.name.split(' ')[0]}<span>.</span></a>
      <nav>
        {['about', 'skills', 'projects', 'contact'].map((s) => (
          <a key={s} href={`#${s}`} onClick={go(s)}>{s}</a>
        ))}
      </nav>
      <motion.div className="progress" style={{ scaleX }} />
    </motion.header>
  )
}

export function Hero() {
  return (
    <Section id="hero" bg="#05060d" index="00">
      <motion.p variants={reveal} className="eyebrow">Hi, I’m {PROFILE.name} —</motion.p>
      <h1 className="title">
        <SplitWords text="Creative" /><br />
        <SplitWords text="Developer" className="accent" />
      </h1>
      <motion.p variants={reveal} className="lead">{PROFILE.tagline}</motion.p>
      <motion.div variants={reveal} className="scroll-hint">
        <span /> Scroll to explore
      </motion.div>
    </Section>
  )
}

export function About() {
  return (
    <Section id="about" bg="#070a1a" align="right" index="01">
      <motion.p variants={reveal} className="eyebrow">About</motion.p>
      <h2 className="title-md"><SplitWords text="Limitless curiosity," /><br /><SplitWords text="pixel-perfect output." className="accent" /></h2>
      <motion.p variants={reveal} className="lead">
        I’m a {PROFILE.role.toLowerCase()} who blends design, motion and real-time 3D. I care about the
        details people feel but don’t notice — easing curves, frame-rates, and the moment a page comes alive.
      </motion.p>
      <motion.div variants={reveal} className="stats">
        <div><b>4+</b><span>years</span></div>
        <div><b>30+</b><span>projects</span></div>
        <div><b>∞</b><span>coffee</span></div>
      </motion.div>
    </Section>
  )
}

export function Skills() {
  return (
    <Section id="skills" bg="#0d0720" index="02">
      <motion.p variants={reveal} className="eyebrow">Toolkit</motion.p>
      <h2 className="title-md"><SplitWords text="Cursed techniques" /><br /><SplitWords text="I use daily" className="accent" /></h2>
      <motion.ul className="chips" variants={stagger}>
        {SKILLS.map((s) => (
          <motion.li key={s} variants={reveal} whileHover={{ y: -4, scale: 1.06 }}>{s}</motion.li>
        ))}
      </motion.ul>
    </Section>
  )
}

export function Projects() {
  return (
    <Section id="projects" bg="#140611" align="right" index="03">
      <motion.p variants={reveal} className="eyebrow">Selected work</motion.p>
      <h2 className="title-md"><SplitWords text="Projects" className="accent" /></h2>
      <motion.div className="cards" variants={stagger}>
        {PROJECTS.map((p) => (
          <motion.a
            href="#"
            key={p.title}
            className="card"
            variants={reveal}
            style={{ '--c': p.color }}
            whileHover={{ y: -8, rotateX: 4, rotateY: -4 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
          >
            <span className="card-tag">{p.tag}</span>
            <h3>{p.title}</h3>
            <p>{p.desc}</p>
            <span className="card-arrow">↗</span>
          </motion.a>
        ))}
      </motion.div>
    </Section>
  )
}

export function Contact() {
  return (
    <Section id="contact" bg="#04070f" align="center" index="04">
      <motion.p variants={reveal} className="eyebrow">Contact</motion.p>
      <h2 className="title"><SplitWords text="Let’s build" /><br /><SplitWords text="something unreal." className="accent" /></h2>
      <motion.a variants={reveal} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }} className="cta" href={`mailto:${PROFILE.email}`}>
        {PROFILE.email}
      </motion.a>
      <motion.div variants={reveal} className="socials">
        {PROFILE.socials.map((s) => <a key={s.label} href={s.href}>{s.label}</a>)}
      </motion.div>
    </Section>
  )
}
