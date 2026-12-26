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
  title: 'I build full-stack web apps with React, Node.js and AI.',
  intro:
    'I\'m Sahil, a MERN + AI developer in Chandigarh, India. For 2.5+ years I have built responsive React and Next.js frontends, Node.js backends, and AI features with LLMs, RAG and n8n automation.',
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
  title: 'MERN stack developer who builds with AI',
  text: 'I build responsive frontends with React, Next.js and TypeScript, and backends with Node.js, Express and MongoDB, including JWT authentication, real-time features and payments. I also bring AI models into web apps through LLM integration, RAG and n8n automation.',
  facts: [
    { label: 'Strongest area', value: 'React and the MERN stack', note: 'Responsive interfaces, REST APIs, real-time features and LLM integration' },
    { label: 'Current role', value: 'Associate Web Developer', note: 'Webspero Solutions, since June 2024' },
    { label: 'Education', value: 'Bachelor of Computer Applications (BCA)', note: 'Panjab University, 2020 – 2023, 77%' },
  ],
}

export const SKILLS = {
  title: 'The tools I reach for',
  stackTitle: 'Full-stack MERN, with AI built in',
  lead: 'I build with MongoDB, Express, React and Node.js, then add AI where it helps: the Gemini API, RAG and n8n automation.',
  // giant rows that stream past behind Gojo
  rows: [
    'React.js  TypeScript  Next.js  Redux Toolkit  Tailwind CSS ',
    'Node.js  Express.js  MongoDB  Socket.IO  WebRTC  REST APIs ',
    'n8n  RAG  Gemini API  MCP  LLM Integration  AI Agents ',
  ],
}

export const SKILL_GROUPS = [
  {
    title: 'Frontend',
    description: 'UI architecture, state management and responsive web apps.',
    items: ['JavaScript (ES6+)', 'TypeScript', 'React.js', 'Next.js', 'Redux Toolkit', 'HTML5', 'CSS3', 'Tailwind CSS', 'Material UI', 'Ant Design', 'Bootstrap', 'SCSS / SASS', 'Gatsby', 'React Hook Form', 'Formik', 'Yup', 'Three.js'],
  },
  {
    title: 'Backend & Database',
    description: 'APIs, authentication, real-time features and data modeling.',
    items: ['Node.js', 'Express.js', 'MongoDB', 'Mongoose', 'REST APIs', 'JWT Authentication', 'Socket.IO', 'WebRTC', 'Zod'],
  },
  {
    title: 'AI & Automation',
    description: 'AI features in web apps, and n8n workflows running in production.',
    items: ['LLM Integration', 'Google Gemini API', 'RAG', 'MCP', 'AI Agents', 'Tool Calling', 'Prompt Engineering', 'Structured Outputs', 'n8n', 'Workflow Automation'],
  },
  {
    title: 'Tools & Platforms',
    description: 'Version control, deployment, issue tracking and performance audits.',
    items: ['Git', 'GitHub', 'Jira', 'Vite', 'Vercel', 'Render', 'Netlify', 'MongoDB Atlas', 'Lighthouse', 'Razorpay'],
  },
  {
    title: 'Core Practices',
    description: 'What I bring to every web project.',
    items: ['Responsive Web Development', 'Performance Optimization', 'SEO', 'Payment Gateway Integration'],
  },
]

export const EXPERIENCE_INTRO = {
  title: 'Where I\u00a0learned to\u00a0ship',
  lead: 'Two teams so far, remote and on-site. I have worked on client apps, backend services and automation workflows.',
}

export const EXPERIENCE = [
  {
    role: 'Associate Web Developer',
    company: 'Webspero Solutions',
    period: 'June 2024 – Present',
    summary: 'Building client web applications end to end: React frontends, Node.js backends and n8n automation, working directly with the clients.',
    points: [
      'Develop responsive client web applications and reusable UI components with React.js, Next.js and Gatsby.',
      'Built major portions of a client application frontend, including authentication, REST API integration, and Razorpay and Bitcoin payment flows.',
      'Improve SEO and loading performance of client websites, using Lighthouse to find and fix issues.',
      'Develop backend features with Node.js, Express.js and MongoDB: authentication, REST APIs, database operations and third-party integrations.',
      'Build production n8n workflows for clients that connect email, Slack, spreadsheets and APIs with LLM responses to replace manual processes.',
      'Built a RAG document chat application for internal learning, prototyped with MCP, AI agents and tool calling, and presented the results in company AI sessions.',
      'Gather requirements, estimate tasks and give technical updates to clients.',
    ],
    tags: ['React.js', 'Next.js', 'Gatsby', 'Node.js', 'Express.js', 'MongoDB', 'Razorpay', 'n8n', 'RAG', 'Lighthouse'],
  },
  {
    role: 'React.js Developer',
    company: 'Deftsoft Informatics',
    period: 'November 2023 – January 2024',
    summary: 'Built and improved React.js interfaces for web applications.',
    points: [
      'Built responsive user interfaces with React.js and Ant Design, managed state with Redux and integrated REST APIs.',
      'Fixed defects and enhanced UI components, tracking issues in Mantis.',
    ],
    tags: ['React.js', 'Ant Design', 'Redux', 'REST APIs', 'Mantis'],
  },
]

export const PROJECT_FILTERS = ['All', 'Client / Professional', 'Personal Project', 'AI & Automation']

// `kind`: one filter, or a list of them. `link` and `repo` (optional) show links to
// the live site and the code; `note` (optional) explains why there are none.
export const PROJECTS = [
  {
    title: 'Droply', kind: ['Personal Project', 'AI & Automation'], badge: 'AI-Powered P2P File Sharing', role: 'Personal project',
    desc: 'Full-stack MERN application that sends files and folders directly between browsers, to up to 5 people at once, with no files stored on the server.',
    points: [
      'Transfers run over WebRTC with Socket.IO signaling, end-to-end encryption (AES-GCM) and a SHA-256 check on every file.',
      'The Google Gemini API reads PDFs, images and text to suggest a title, summary, tags and clearer file names, and flags sensitive content before sharing.',
      'System instructions, JSON schema structured outputs and Zod validation reduce prompt injection risk.',
      'Streamed a 2.2 GB test file to disk with steady memory use.',
    ],
    tags: ['React', 'Node.js', 'Express.js', 'MongoDB', 'WebRTC', 'Socket.IO', 'Google Gemini API', 'Zod'],
    link: 'https://droply-psi.vercel.app/',
    repo: 'https://github.com/VR-XOLO/droply',
  },
  {
    title: 'RAG Architecture in 3D', kind: ['Personal Project', 'AI & Automation'], badge: '3D Interactive Explainer', role: 'Personal project',
    desc: 'Interactive website that explains an 11-stage RAG pipeline to developers. As you scroll, a 3D model follows the data from a PDF to a cited answer.',
    points: [
      'Covers text extraction, chunking, embeddings, Pinecone storage, an AI guard, similarity search and answer generation with Gemini.',
      'Each stage shows its input and output, Next.js example code and a common mistake.',
      'Ends with the full model to explore and sample questions to replay.',
    ],
    tags: ['React', 'TypeScript', 'Three.js (React Three Fiber)', 'Tailwind CSS', 'Vite'],
    link: 'https://rag-explainer-six.vercel.app/',
  },
  {
    title: 'PrizePump', kind: 'Client / Professional', badge: 'Auth & Payment Flows', role: 'Frontend Developer',
    desc: 'React-based web application featuring user authentication, REST API connectivity, and multi-method checkout.',
    points: ['Developed major portions of the frontend.', 'Implemented auth, REST integrations and Razorpay + Bitcoin payment flows with transaction states.'],
    tags: ['React.js', 'JavaScript', 'REST APIs', 'Razorpay', 'Bitcoin Payments'],
    note: 'Client project, so the live link is not shared publicly.',
  },
  {
    title: 'Node Talk', kind: 'Personal Project', badge: 'MERN + Socket.IO', role: 'MERN Stack Developer',
    desc: 'Real-time chat application built end to end on the MERN stack.',
    points: ['Socket.IO messaging with group chats, typing indicators and notifications.', 'Secured with JWT authentication and bcrypt password hashing.'],
    tags: ['MongoDB', 'Express.js', 'React.js', 'Node.js', 'Socket.IO', 'JWT'],
    note: 'Personal project, no live demo yet.',
  },
  {
    title: 'VillaWay', kind: 'Client / Professional', badge: 'SEO & Lighthouse', role: 'Frontend / SEO & Performance',
    desc: 'Client web experience focused on responsive UI delivery, search optimization, and Core Web Vitals performance.',
    points: ['Contributed to frontend development and SEO requirements.', 'Used Lighthouse to improve loading performance and UX.'],
    tags: ['React.js', 'HTML5', 'CSS3', 'SEO', 'Lighthouse'],
    note: 'Client project, so the live link is not shared publicly.',
  },
  {
    title: 'Vibras', kind: 'Client / Professional', badge: 'Frontend Architecture', role: 'Frontend Developer',
    desc: 'Iterative frontend page delivery and feature enhancements built cleanly inside an existing client codebase.',
    points: ['Developed pages, feature updates and client-requested changes within an existing codebase.'],
    tags: ['React.js', 'JavaScript', 'CSS3', 'REST APIs'],
    note: 'Client project, so the live link is not shared publicly.',
  },
  {
    title: 'n8n Automation Projects', kind: 'AI & Automation', badge: 'n8n Pipeline', role: 'Automation / AI Workflows',
    desc: 'Automated operational pipelines orchestrating messaging tools, spreadsheets, external APIs, and LLM responses.',
    points: ['Workflows connecting email, Slack, spreadsheets, APIs and LLM services to automate manual processes.'],
    tags: ['n8n', 'LLM Integrations', 'REST APIs', 'Slack', 'Email', 'Spreadsheets'],
    note: 'Client work, so the workflows are not public.',
  },
  {
    title: 'RAG Document Chat', kind: 'AI & Automation', badge: 'RAG Retrieval Flow', role: 'Internal Learning Project',
    desc: 'Practical retrieval-augmented generation application for querying uploaded documents with grounded AI answers.',
    points: ['Covers document ingestion, chunking, retrieval and LLM answers.'],
    tags: ['RAG', 'LLM Integrations', 'Generative AI', 'Document Retrieval'],
    note: 'Internal learning project, so there is no public demo.',
  },
]

export const AI_WORK = {
  title: 'If I do it twice, I try to automate it',
  lead: 'I build AI features into web apps and run n8n workflows in production for clients. I explore RAG, MCP and AI agents through hands-on projects.',
  items: [
    {
      title: 'n8n Automation Workflows',
      desc: 'Production workflow automation for clients, connecting communication channels, structured data, and LLM-generated outputs.',
      points: ['Automated pipelines integrating email, Slack, spreadsheets and third-party APIs.', 'LLM-based response generation to streamline repetitive tasks.'],
      tags: ['n8n', 'LLM Integrations', 'Slack', 'Email', 'REST APIs'],
    },
    {
      title: 'Gemini AI in Droply',
      desc: 'AI file descriptions inside my peer-to-peer file sharing app.',
      points: ['Reads PDFs, images and text, then suggests a title, summary, tags and clearer file names.', 'Structured outputs and Zod validation keep the answers safe to use.'],
      tags: ['Google Gemini API', 'Structured Outputs', 'Prompt Engineering'],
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
  lead: 'I am open to frontend and full-stack roles, React and MERN consulting, and AI or automation projects. Tell me what you need and what is slowing you down.',
  topics: ['Frontend / React Role', 'Full-Stack MERN Role', 'n8n & AI Automation', 'Freelance / Project Inquiry'],
}
