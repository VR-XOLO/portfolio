// ─────────────────────────────────────────────────────────────
//  Portfolio config: content, 3D poses and scroll choreography.
// ─────────────────────────────────────────────────────────────

// ── 3D character ────────────────────────────────────────────
// One rigged model, built from the three sculpted pose files by
// scripts/build-rig.mjs. Poses: wave | point | present.
export const MODEL_URL = '/models/gojo-rig.glb'

// ── Scroll stops ────────────────────────────────────────────
// One entry per element with data-stop="<id>" in the page, in page order.
// x / y: where Gojo's feet go (world units; x is scaled to the screen width)
// legs: stance while standing there: relaxed | braced | hover
// rotY: turn in radians, scale: size, mirror: flip the pose left↔right
// action: energy at that stop: aura | red | infinity | blue | lightning | purple | domain | sparks
// hue: colour of the star field and the light behind him (0–1)
export const STOPS = [
  { id: 'hero', pose: 'wave', legs: 'relaxed', mirror: false, x: 2.5, y: -2.5, rotY: -0.25, scale: 2.3, action: 'aura', hue: 0.6 },
  { id: 'about', pose: 'point', legs: 'braced', mirror: false, x: -2.9, y: -1.95, rotY: 0.35, scale: 1.85, action: 'red', hue: 0.98 },
  { id: 'skills', pose: 'present', legs: 'hover', mirror: true, x: 0, y: -2.35, rotY: 0, scale: 1.7, action: 'infinity', hue: 0.58 },
  { id: 'stack', pose: 'present', legs: 'relaxed', mirror: true, x: -3.35, y: -1.95, rotY: 0.45, scale: 1.8, action: 'blue', hue: 0.56 },
  { id: 'experience', pose: 'point', legs: 'braced', mirror: true, x: 3.0, y: -1.95, rotY: -0.35, scale: 1.85, action: 'lightning', hue: 0.66 },
  { id: 'projects', pose: 'point', legs: 'braced', mirror: false, x: -3.5, y: -1.95, rotY: 0.4, scale: 1.8, action: 'purple', hue: 0.78 },
  { id: 'ai-work', pose: 'wave', legs: 'hover', mirror: false, x: 0, y: -2.6, rotY: 0, scale: 1.4, action: 'domain', hue: 0.72 },
  { id: 'contact', pose: 'wave', legs: 'relaxed', mirror: false, x: 2.5, y: -2.5, rotY: -0.25, scale: 2.3, action: 'sparks', hue: 0.62 },
]

// ── Content ─────────────────────────────────────────────────
export const PROFILE = {
  name: 'Mohammad Sahil',
  title: 'I build web apps and automate the busywork behind them.',
  intro:
    'I\'m Sahil, a MERN stack developer in Chandigarh, India. For 2+ years I have been turning client briefs into fast React apps, and repetitive tasks into workflows that run themselves.',
  email: 'mohdsahil3718@gmail.com',
  github: 'https://github.com/VR-XOLO',
  linkedin: 'https://www.linkedin.com/in/mohammad-sahil-a198891b3',
}

export const NAV = [
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#skills' },
  { label: 'Experience', href: '#experience' },
  { label: 'Projects', href: '#projects' },
  { label: 'AI & Automation', href: '#ai-work' },
  { label: 'Contact', href: '#contact' },
]

export const ABOUT = {
  title: 'I start with the screen and follow it down to the database',
  text: 'Most of my work is frontend: React and TypeScript interfaces that hold up on any screen. When a feature needs more, I also build the Node.js API, the Razorpay checkout or the n8n workflow behind it. Lately I spend my learning time on RAG, MCP and AI agents.',
  facts: [
    { label: 'Strongest area', value: 'Frontend', note: 'Responsive React interfaces, clean architecture and reliable integrations' },
    { label: 'Current role', value: 'Associate Web Developer', note: 'Webspero Solutions, since June 2024' },
    { label: 'Education', value: 'Bachelor of Computer Applications (BCA)', note: 'Punjab University, 2020 – 2023, 77%' },
  ],
}

export const SKILLS = {
  title: 'The tools I reach for',
  stackTitle: 'React first, and the rest of the stack when it counts',
  lead: 'I spend most days in React, JavaScript and TypeScript. Around that I write MERN backends and connect apps to n8n and LLMs.',
  // giant rows that stream past behind Gojo
  rows: [
    'React.js  TypeScript  Next.js  Redux Toolkit  Tailwind CSS ',
    'Node.js  Express.js  MongoDB  Socket.IO  REST APIs ',
    'n8n  RAG  MCP  LLM Integrations  AI Agents ',
  ],
}

export const SKILL_GROUPS = [
  {
    title: 'Frontend',
    description: 'Primary engineering focus: UI architecture, state, and responsive web apps.',
    items: ['React.js', 'JavaScript', 'TypeScript', 'Next.js', 'Redux Toolkit', 'Tailwind CSS', 'Ant Design', 'Material UI', 'Gatsby', 'SCSS / SASS', 'React Hook Form', 'Formik', 'Yup'],
  },
  {
    title: 'Backend',
    description: 'In-house APIs, authentication, live messaging, and data modeling.',
    items: ['Node.js', 'Express.js', 'MongoDB', 'REST APIs', 'JWT Authentication', 'Socket.IO'],
  },
  {
    title: 'AI & Automation',
    description: 'Workflow automation in production and internal AI exploration.',
    items: ['n8n', 'LLM Integrations', 'RAG', 'MCP', 'AI Agents', 'Tool Calling'],
  },
  {
    title: 'Tools & Platforms',
    description: 'Version control, deployment, issue tracking, and auditing.',
    items: ['Git', 'GitHub', 'Jira', 'Vercel', 'Netlify', 'Lighthouse', 'Mantis'],
  },
  {
    title: 'Core Practices',
    description: 'Applied across client and internal web projects.',
    items: ['Responsive Web Development', 'Performance Optimization', 'SEO', 'Payment Gateway Integration'],
  },
]

export const EXPERIENCE_INTRO = {
  title: 'Where I\u00a0learned to\u00a0ship',
  lead: 'Two teams so far, remote and on-site. I have built client apps, in-house services and the automations that keep them moving.',
}

export const EXPERIENCE = [
  {
    role: 'Associate Web Developer',
    company: 'Webspero Solutions',
    period: 'June 2024 – Present',
    summary: 'Leading frontend implementation across client web applications while contributing to in-house MERN backend services, payment flows, SEO optimization, and n8n/AI automation.',
    points: [
      'Develop and maintain responsive web applications primarily using React.js, with hands-on Next.js and Gatsby across client projects.',
      'Contribute to Node.js, Express.js and MongoDB backend work: authentication, APIs, database operations and integrations for an in-house project.',
      'Implement frontend payment flows for Razorpay and Bitcoin, including payment UI, API integration and success/failure handling.',
      'Work on SEO and Lighthouse-based performance optimization.',
      'Build n8n automation workflows involving email, Slack, spreadsheets, APIs and LLM-based responses.',
      'Built a RAG-based document-chat app for internal AI learning; explored MCP, AI agents and tool calling, and shared learnings in internal sessions.',
    ],
    tags: ['React.js', 'Next.js', 'Gatsby', 'TypeScript', 'Node.js', 'Express.js', 'MongoDB', 'Razorpay', 'n8n', 'RAG', 'Lighthouse'],
  },
  {
    role: 'React.js Developer',
    company: 'Deftsoft Infomatics',
    period: 'November 2023 – January 2024',
    summary: 'Focused on building responsive React.js interfaces, Redux state management, API integration, and UI defect resolution.',
    points: [
      'Developed responsive interfaces using React.js and Ant Design.',
      'Managed application state with Redux and integrated APIs.',
      'Worked on UI components, debugging and enhancements; used Mantis for issue tracking.',
    ],
    tags: ['React.js', 'Ant Design', 'Redux', 'REST APIs', 'Mantis'],
  },
]

export const PROJECT_FILTERS = ['All', 'Client / Professional', 'Personal Project', 'AI & Automation']

export const PROJECTS = [
  {
    title: 'PrizePump', kind: 'Client / Professional', badge: 'Auth & Payment Flows', role: 'Frontend Developer',
    desc: 'React-based web application featuring user authentication, REST API connectivity, and multi-method checkout.',
    points: ['Developed major portions of the frontend.', 'Implemented auth, REST integrations and Razorpay + Bitcoin payment flows with transaction states.'],
    tags: ['React.js', 'JavaScript', 'REST APIs', 'Razorpay', 'Bitcoin Payments'],
    note: 'Client project: live link & screenshots withheld pending permission.',
  },
  {
    title: 'Node Talk', kind: 'Personal Project', badge: 'MERN + Socket.IO', role: 'MERN Stack Developer',
    desc: 'Live chat application built end-to-end on the MERN stack with instant bi-directional messaging via Socket.IO.',
    points: ['Built the chat with MERN and Socket.IO.', 'JWT auth, Bcrypt.js hashing, MongoDB data and Avatar API integration.'],
    tags: ['MongoDB', 'Express.js', 'React.js', 'Node.js', 'Socket.IO', 'JWT'],
    note: 'Repository & live demo URL pending verification.',
  },
  {
    title: 'VillaWay', kind: 'Client / Professional', badge: 'SEO & Lighthouse', role: 'Frontend / SEO & Performance',
    desc: 'Client web experience focused on responsive UI delivery, search optimization, and Core Web Vitals performance.',
    points: ['Contributed to frontend development and SEO requirements.', 'Used Lighthouse to improve loading performance and UX.'],
    tags: ['React.js', 'HTML5', 'CSS3', 'SEO', 'Lighthouse'],
    note: 'Client project: live link & screenshots withheld pending permission.',
  },
  {
    title: 'Vibras', kind: 'Client / Professional', badge: 'Frontend Architecture', role: 'Frontend Developer',
    desc: 'Iterative frontend page delivery and feature enhancements built cleanly inside an existing client codebase.',
    points: ['Developed pages, feature updates and client-requested changes within an existing codebase.'],
    tags: ['React.js', 'JavaScript', 'CSS3', 'REST APIs'],
    note: 'Client project: live link & screenshots withheld pending permission.',
  },
  {
    title: 'n8n Automation Projects', kind: 'AI & Automation', badge: 'n8n Pipeline', role: 'Automation / AI Workflows',
    desc: 'Automated operational pipelines orchestrating messaging tools, spreadsheets, external APIs, and LLM responses.',
    points: ['Workflows connecting email, Slack, spreadsheets, APIs and LLM services to automate manual processes.'],
    tags: ['n8n', 'LLM Integrations', 'REST APIs', 'Slack', 'Email', 'Spreadsheets'],
    note: 'Internal workflow architecture: abstract diagram preview shown.',
  },
  {
    title: 'RAG Document Chat', kind: 'AI & Automation', badge: 'RAG Retrieval Flow', role: 'Internal Learning Project',
    desc: 'Practical retrieval-augmented generation application for querying uploaded documents with grounded AI answers.',
    points: ['Document ingestion, retrieval and AI-generated responses.'],
    tags: ['RAG', 'LLM Integrations', 'Generative AI', 'Document Retrieval'],
    note: 'Internal learning project: architecture preview shown.',
  },
]

export const AI_WORK = {
  title: 'If I do it twice, I try to automate it',
  lead: 'My n8n workflows run in production. RAG, MCP and tool calling are what I am learning through internal projects.',
  items: [
    {
      title: 'n8n Automation Workflows',
      desc: 'Production workflow automation connecting communication channels, structured data, and LLM-generated outputs.',
      points: ['Automated pipelines integrating email, Slack, spreadsheets and third-party APIs.', 'LLM-based response generation to streamline repetitive tasks.'],
      tags: ['n8n', 'LLM Integrations', 'Slack', 'Email', 'REST APIs'],
    },
    {
      title: 'RAG Document Chat Application',
      desc: 'Hands-on retrieval-augmented generation app developed for internal AI upskilling.',
      points: ['Document ingestion and chunking pipelines for knowledge indexing.', 'Context retrieval connected to LLM responses for document Q&A.'],
      tags: ['RAG', 'Retrieval', 'Generative AI'],
    },
    {
      title: 'MCP, AI Agents & Tool Calling',
      desc: 'Structured exploration of Model Context Protocol, agent workflows, and tool-calling patterns.',
      points: ['How MCP connects models to structured tools and external context.', 'Shared prototypes in internal knowledge-sharing sessions.'],
      tags: ['MCP', 'AI Agents', 'Tool Calling'],
    },
  ],
}

export const CONTACT = {
  title: "Have something to build? Let's talk",
  lead: 'I am open to frontend and full-stack roles, React and MERN consulting, and automation projects. Tell me what you need and what is slowing you down.',
  topics: ['Frontend / React Role', 'Full-Stack MERN Role', 'n8n & AI Automation', 'Freelance / Project Inquiry'],
}
