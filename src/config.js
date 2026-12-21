// ─────────────────────────────────────────────────────────────
//  Portfolio config: content, 3D poses and scroll choreography.
// ─────────────────────────────────────────────────────────────

// ── 3D poses ────────────────────────────────────────────────
// Static pose models (origin at the feet, ~1.9 units tall), compressed with
// gltf-transform (meshopt). Originals live in /design-ref.
// `hand` is the gesture hand / fingertip in the model's own coordinates:
// that's where energy effects attach. Mirroring flips the model left↔right.
export const POSES = {
  wave: { url: '/models/gojo-wave.glb', hand: [-0.23, 1.56, 0.37] },
  point: { url: '/models/gojo-point.glb', hand: [0.87, 1.44, 0.05] },
  present: { url: '/models/gojo-present.glb', hand: [-0.64, 1.2, 0.2] },
}
export const MODEL_TOON = false // true = flat cel-shading, false = soft lit look

// ── Scroll stops ────────────────────────────────────────────
// One entry per element with data-stop="<id>" in the page, in page order.
// x / y: where Gojo's feet go (world units; x is scaled to the screen width)
// rotY: turn in radians, scale: size, mirror: flip the pose left↔right
// action: energy effect at that stop: aura | red | infinity | blue | lightning | purple | domain | sparks
// hue: accent colour of the effects / galaxy (0–1)
export const STOPS = [
  { id: 'hero', pose: 'wave', mirror: false, x: 2.6, y: -1.75, rotY: -0.25, scale: 1.8, action: 'aura', hue: 0.6 },
  { id: 'about', pose: 'point', mirror: false, x: -2.9, y: -1.45, rotY: 0.35, scale: 1.45, action: 'red', hue: 0.98 },
  { id: 'skills', pose: 'present', mirror: true, x: 0, y: -1.95, rotY: 0, scale: 1.05, action: 'infinity', hue: 0.58 },
  { id: 'stack', pose: 'present', mirror: true, x: -3.3, y: -1.5, rotY: 0.45, scale: 1.4, action: 'blue', hue: 0.56 },
  { id: 'experience', pose: 'point', mirror: true, x: 3.1, y: -1.45, rotY: -0.35, scale: 1.45, action: 'lightning', hue: 0.66 },
  { id: 'projects', pose: 'point', mirror: false, x: -3.4, y: -1.5, rotY: 0.4, scale: 1.4, action: 'purple', hue: 0.78 },
  { id: 'ai-work', pose: 'wave', mirror: false, x: 0, y: -2.35, rotY: 0, scale: 1.45, action: 'domain', hue: 0.72 },
  { id: 'contact', pose: 'wave', mirror: true, x: 0, y: -3.1, rotY: 0.1, scale: 1.5, action: 'sparks', hue: 0.62 },
]

// ── Content ─────────────────────────────────────────────────
export const PROFILE = {
  name: 'Mohammad Sahil',
  initials: 'MS',
  headline: 'MERN Stack Developer | React.js | Next.js | Node.js',
  location: 'Chandigarh, India',
  roles: [
    'MERN Stack Developer',
    'React.js & TypeScript Specialist',
    'Next.js & Frontend Engineer',
    'n8n & AI Workflow Builder',
  ],
  title: 'Building modern web experiences with React, Node.js & AI-powered automation.',
  intro:
    'MERN Stack Developer with 2+ years of professional experience building responsive applications, integrations, and automation workflows.',
  email: 'mohdsahil3718@gmail.com',
  github: 'https://github.com/VR-XOLO',
  linkedin: 'https://www.linkedin.com/in/mohammad-sahil-a198891b3',
  resume: '/resume.pdf', // drop your PDF in /public/resume.pdf
  stats: [
    { label: 'Experience', value: 2, suffix: '+ Years' },
    { label: 'Core Focus', text: 'React & MERN' },
    { label: 'Automation', text: 'n8n & RAG' },
  ],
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
  eyebrow: 'About',
  title: 'Frontend craft backed by full-stack delivery',
  lead: 'Full-Stack Developer focused on React, Node.js, and AI-powered automation.',
  strongest: { label: 'Strongest Area', value: 'Frontend', note: 'Responsive React interfaces, clean architecture & reliable integrations', chips: ['React.js', 'TypeScript', 'Next.js'] },
  paragraphs: [
    'I am a MERN Stack Developer based in Chandigarh, India, with 2+ years of professional experience building responsive, user-focused web applications. Frontend engineering with React.js, JavaScript, and TypeScript is my strongest area, paired with hands-on Next.js and Gatsby experience across client projects.',
    'Beyond frontend delivery, I contribute to full-stack Node.js, Express.js, and MongoDB development for in-house products, implement payment integrations such as Razorpay and Bitcoin, optimize SEO and Lighthouse performance, and build practical n8n and AI-powered automation workflows.',
  ],
  tags: ['MERN In-House APIs', 'n8n & RAG Workflows'],
  // words in the paragraphs that get highlighted
  highlight: ['React.js', 'JavaScript', 'TypeScript', 'Next.js', 'Gatsby', 'Node.js', 'Express.js', 'MongoDB', 'Razorpay', 'Bitcoin', 'SEO', 'Lighthouse', 'n8n', '2+ years'],
  focus: [
    { label: 'Build', text: 'React UIs that stay fast and accessible' },
    { label: 'Ship', text: 'APIs, auth, payments and real-time features' },
    { label: 'Automate', text: 'n8n workflows and RAG-powered tools' },
  ],
  cards: [
    { kicker: 'Current Role', badge: 'Active', title: 'Associate Web Developer', sub: 'Webspero Solutions', meta: 'June 2024 – Present' },
    { kicker: 'Foundation', title: 'Bachelor of Computer Applications (BCA)', sub: 'Punjab University (2020 – 2023) · 77%', meta: 'Chandigarh, India' },
  ],
  dailyStack: ['React.js', 'TypeScript', 'JavaScript', 'Next.js', 'Tailwind CSS', 'Redux Toolkit', 'Node.js', 'Express.js', 'MongoDB', 'Socket.IO', 'n8n', 'RAG', 'Razorpay'],
}

export const SKILLS = {
  eyebrow: 'Tech Stack',
  title: 'Skills & orbital technology map',
  lead: 'Focused primarily on React.js, JavaScript, and TypeScript frontend engineering, complemented by MERN backend work and practical n8n/AI integrations.',
  rotating: ['Frontend first', 'Full-stack ready', 'Automation minded'],
  rows: [
    'React.js ✦ TypeScript ✦ JavaScript ✦ Next.js ✦ Tailwind CSS ✦ Redux Toolkit ✦ Ant Design ✦ Material UI ✦ ',
    'Node.js ✦ Express.js ✦ MongoDB ✦ REST APIs ✦ Socket.IO ✦ JWT Auth ✦ n8n ✦ RAG ✦ MCP ✦ Vercel ✦ ',
  ],
}

export const SKILL_GROUPS = [
  {
    title: 'Frontend',
    label: 'Core Strength',
    description: 'Primary engineering focus: UI architecture, state, and responsive web apps.',
    items: ['React.js', 'JavaScript', 'TypeScript', 'Next.js', 'Redux Toolkit', 'Tailwind CSS', 'Ant Design', 'Material UI', 'Gatsby', 'SCSS / SASS', 'React Hook Form', 'Formik', 'Yup'],
    span: [2, 2],
  },
  {
    title: 'Backend',
    label: 'Production Experience',
    description: 'In-house APIs, authentication, real-time messaging, and data modeling.',
    items: ['Node.js', 'Express.js', 'MongoDB', 'REST APIs', 'JWT Authentication', 'Socket.IO'],
    span: [2, 1],
  },
  {
    title: 'AI & Automation',
    label: 'Hands-on',
    description: 'Workflow automation in production and internal AI exploration.',
    items: ['n8n', 'LLM Integrations', 'RAG', 'MCP', 'AI Agents', 'Tool Calling'],
    span: [1, 1],
  },
  {
    title: 'Tools & Platforms',
    label: 'Daily',
    description: 'Version control, deployment, issue tracking, and auditing.',
    items: ['Git', 'GitHub', 'Jira', 'Vercel', 'Netlify', 'Lighthouse', 'Mantis'],
    span: [1, 1],
  },
  {
    title: 'Core Practices',
    label: 'Delivery',
    description: 'Applied across client and internal web projects.',
    items: ['Responsive Web Development', 'Performance Optimization', 'SEO', 'Payment Gateway Integration'],
    span: [4, 1],
  },
]

export const EXPERIENCE = [
  {
    role: 'Associate Web Developer',
    company: 'Webspero Solutions',
    period: 'June 2024 – Present',
    current: true,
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
    title: 'PrizePump', kind: 'Client / Professional', badge: 'Auth & Payment Flows', role: 'Frontend Developer', color: '#7c6cff',
    desc: 'React-based web application featuring user authentication, REST API connectivity, and multi-method checkout.',
    points: ['Developed major portions of the frontend.', 'Implemented auth, REST integrations and Razorpay + Bitcoin payment flows with transaction states.'],
    tags: ['React.js', 'JavaScript', 'REST APIs', 'Razorpay', 'Bitcoin Payments'],
    note: 'Client project: live link & screenshots withheld pending permission.',
  },
  {
    title: 'Node Talk', kind: 'Personal Project', badge: 'MERN + Socket.IO', role: 'MERN Stack Developer', color: '#38bdf8',
    desc: 'Real-time chat application built end-to-end on the MERN stack with instant bi-directional messaging via Socket.IO.',
    points: ['Built real-time chat with MERN and Socket.IO.', 'JWT auth, Bcrypt.js hashing, MongoDB data and Avatar API integration.'],
    tags: ['MongoDB', 'Express.js', 'React.js', 'Node.js', 'Socket.IO', 'JWT'],
    note: 'Repository & live demo URL pending verification.',
  },
  {
    title: 'VillaWay', kind: 'Client / Professional', badge: 'SEO & Lighthouse', role: 'Frontend / SEO & Performance', color: '#22c55e',
    desc: 'Client web experience focused on responsive UI delivery, search optimization, and Core Web Vitals performance.',
    points: ['Contributed to frontend development and SEO requirements.', 'Used Lighthouse to improve loading performance and UX.'],
    tags: ['React.js', 'HTML5', 'CSS3', 'SEO', 'Lighthouse'],
    note: 'Client project: live link & screenshots withheld pending permission.',
  },
  {
    title: 'Vibras', kind: 'Client / Professional', badge: 'Frontend Architecture', role: 'Frontend Developer', color: '#f59e0b',
    desc: 'Iterative frontend page delivery and feature enhancements built cleanly inside an existing client codebase.',
    points: ['Developed pages, feature updates and client-requested changes within an existing codebase.'],
    tags: ['React.js', 'JavaScript', 'CSS3', 'REST APIs'],
    note: 'Client project: live link & screenshots withheld pending permission.',
  },
  {
    title: 'n8n Automation Projects', kind: 'AI & Automation', badge: 'n8n Pipeline', role: 'Automation / AI Workflows', color: '#ef4444',
    desc: 'Automated operational pipelines orchestrating messaging tools, spreadsheets, external APIs, and LLM responses.',
    points: ['Workflows connecting email, Slack, spreadsheets, APIs and LLM services to automate manual processes.'],
    tags: ['n8n', 'LLM Integrations', 'REST APIs', 'Slack', 'Email', 'Spreadsheets'],
    note: 'Internal workflow architecture: abstract diagram preview shown.',
  },
  {
    title: 'RAG Document Chat', kind: 'AI & Automation', badge: 'RAG Retrieval Flow', role: 'Internal Learning Project', color: '#a855f7',
    desc: 'Practical retrieval-augmented generation application for querying uploaded documents with grounded AI answers.',
    points: ['Document ingestion, retrieval and AI-generated responses.'],
    tags: ['RAG', 'LLM Integrations', 'Generative AI', 'Document Retrieval'],
    note: 'Internal learning project: architecture preview shown.',
  },
]

export const AI_WORK = {
  eyebrow: 'AI & Automation',
  title: 'Workflow automation & AI exploration',
  lead: 'A transparent look at my production n8n automation workflows alongside internal AI learning projects covering RAG, MCP, and tool calling.',
  items: [
    {
      kicker: 'Professional Work', title: 'n8n Automation Workflows',
      desc: 'Production workflow automation connecting communication channels, structured data, and LLM-generated outputs.',
      points: ['Automated pipelines integrating email, Slack, spreadsheets and third-party APIs.', 'LLM-based response generation to streamline repetitive tasks.'],
      tags: ['n8n', 'LLM Integrations', 'Slack', 'Email', 'REST APIs'], color: '#ef4444',
    },
    {
      kicker: 'Internal Learning', title: 'RAG Document Chat Application',
      desc: 'Hands-on retrieval-augmented generation app developed for internal AI upskilling.',
      points: ['Document ingestion and chunking pipelines for knowledge indexing.', 'Context retrieval connected to LLM responses for document Q&A.'],
      tags: ['RAG', 'Retrieval', 'Generative AI'], color: '#38bdf8',
    },
    {
      kicker: 'Internal Exploration', title: 'MCP, AI Agents & Tool Calling',
      desc: 'Structured exploration of Model Context Protocol, agent workflows, and tool-calling patterns.',
      points: ['How MCP connects models to structured tools and external context.', 'Shared prototypes in internal knowledge-sharing sessions.'],
      tags: ['MCP', 'AI Agents', 'Tool Calling'], color: '#a855f7',
    },
  ],
}

export const CONTACT = {
  eyebrow: 'Contact',
  title: "Let's build something reliable together",
  lead: 'Open to full-stack / frontend engineering roles, React & MERN consulting, and practical workflow automation projects.',
  topics: ['Frontend / React Role', 'Full-Stack MERN Role', 'n8n & AI Automation', 'Freelance / Project Inquiry'],
}
