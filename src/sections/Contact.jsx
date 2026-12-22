import { useState } from 'react'
import { CONTACT, PROFILE } from '../config'
import { Section, Heading } from './ui'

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
      /* clipboard blocked: the mailto link still works */
    }
  }

  return (
    <Section id="contact">
      <Heading title={CONTACT.title} lead={CONTACT.lead} />
      <p className="topic-label" id="topic-label">What is it about?</p>
      <div className="choices" role="group" aria-labelledby="topic-label">
        {CONTACT.topics.map((t) => (
          <button key={t} aria-pressed={t === topic} onClick={() => setTopic(t)}>{t}</button>
        ))}
      </div>
      <div className="actions">
        <a href={mailto} className="btn">Email me</a>
        <button className="text-link" onClick={copy} aria-live="polite">
          {copied ? 'Email address copied' : 'Copy email address'}
        </button>
      </div>
      <address className="links">
        <a href={mailto}>{PROFILE.email}</a>
        <a href={PROFILE.github} target="_blank" rel="noreferrer">GitHub</a>
        <a href={PROFILE.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
      </address>
    </Section>
  )
}
