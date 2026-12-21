/**
 * Single source of truth for all portfolio copy. Sections stay presentational
 * and read from here. Update content in this file only.
 * Every fact and figure here comes from public/Kishan-Panchal-CV.pdf; keep the
 * two in step.
 */

export const GITHUB_USERNAME = 'Kishan0503'

export const identity = {
  name: 'Kishan Panchal',
  title: 'Software Engineer · Tech Lead',
  tagline:
    'I design scalable backends and AI-driven products, and lead the team that ships them.',
  experience: '4+ years',
  focus: 'Backend architecture + applied AI',
  location: 'Ahmedabad, Gujarat, India',
  timezone: 'IST · UTC+5:30',
  availability: 'Anytime',
  profileImage: '/ProfileImage.jpg',
  resume: '/Kishan-Panchal-CV.pdf',
}

export const socials = {
  email: 'kishanpanchal0503@gmail.com',
  phone: '+91 6356183766',
  github: `https://github.com/${GITHUB_USERNAME}`,
  linkedin: 'https://www.linkedin.com/in/kishan-panchal-15792622b',
}

export const skills = [
  {
    category: 'Backend',
    primary: true,
    items: [
      'Python',
      'FastAPI',
      'Django',
      'Django REST Framework',
      'Microservices',
      'Event-driven architecture',
      'REST APIs',
      'Celery',
    ],
  },
  {
    category: 'AI / ML',
    primary: true,
    items: [
      'LangChain',
      'LangGraph',
      'RAG pipelines',
      'pgvector',
      'Prompt engineering',
      'GPT-4 / 4o',
      'Gemini',
      'Claude',
      'Vapi.ai',
      'OCR & Document AI',
    ],
  },
  {
    category: 'Data & Cloud',
    items: ['PostgreSQL', 'MySQL', 'Redis', 'AWS', 'Azure', 'Docker', 'CI/CD'],
  },
  {
    category: 'Leadership',
    items: ['Technical leadership', 'System design', 'Mentoring', 'Client communication'],
  },
]

export const timeline = [
  {
    period: 'Mar 2022 – Jun 2025',
    company: 'Samcom Techno Brains Pvt. Ltd.',
    title: 'Python Developer',
    growth: 'Python Developer → Senior Python Developer',
    highlight:
      'Built AI voice agents, an LLM email platform and a Document AI pipeline. Cut API latency by 40% with Celery and Redis, and grew into system design, client delivery and mentoring.',
  },
  {
    period: 'Jul 2025 – Present',
    company: 'Openxcell',
    title: 'Software Engineer',
    growth: 'Software Engineer → Tech Lead',
    highlight:
      'Promoted to Tech Lead within 3–4 months of joining. Leads 20 developers on Kairos OS, owns the architecture of 12+ microservices, and is the client’s primary technical contact.',
  },
]

export const featuredProject = {
  name: 'Kairos OS',
  tagline:
    'An enterprise operating system for property construction and maintenance, where owners, vendors, contractors and Kairos staff work in one place.',
  stack: ['FastAPI', 'Microservices', 'PostgreSQL', 'Redis', 'Docker', 'Azure'],
  role: 'Tech Lead',
  highlights: [
    'Leads a team of 20 developers and drives the architecture decisions.',
    'Designed 12+ microservices for high availability and fault tolerance, using event-driven design, async processing and caching.',
    'Automated task management: notifications fire on project and work-order creation, assignment, completion and approval.',
    'Vendor work runs end to end, from admin approval and quality checks to invoices for completed line items.',
    'Primary technical contact for the client, turning business requirements into engineering plans.',
  ],
}

export const projects = [
  {
    name: 'AI Marketing Voice Agents',
    description:
      'Real-time AI voice agents for outbound marketing calls. Prompts adapt each conversation to real estate, insurance or solar, and lifted lead conversion by 25%.',
    stack: ['Vapi.ai', 'Prompt engineering'],
    role: 'Backend Developer',
    tag: 'AI / Voice',
  },
  {
    name: 'AI Email Writer',
    description:
      'LLM-powered email generation with persona and tone control. Several models are orchestrated for quality, and replies stream in real time.',
    stack: ['FastAPI', 'LangChain', 'GPT-4'],
    role: 'Backend Developer',
    tag: 'AI / LLM',
  },
  {
    name: 'Xemi',
    description:
      'A SaaS platform that automates import and export: real-time shipment tracking, ICEGATE customs workflows, DSC digital signing, and AI extraction and validation of trade documents.',
    stack: ['Django REST Framework', 'FastAPI', 'Celery', 'PostgreSQL', 'AWS'],
    role: 'Backend Developer',
    tag: 'Logistics / SaaS',
  },
]

export const chatbot = {
  intro:
    "Hi! I'm Kishan's scripted assistant. Pick a question below and I'll answer from his CV.",
  qa: [
    {
      q: "What's your tech stack?",
      a: 'Backend: Python, FastAPI, Django and Django REST Framework, Celery, in microservice and event-driven architectures. AI: LangChain, RAG pipelines with pgvector, prompt engineering, GPT-4, Gemini and Claude, Vapi.ai, OCR and Document AI. Data and cloud: PostgreSQL, MySQL, Redis, AWS, Azure, Docker.',
    },
    {
      q: 'How much experience do you have?',
      a: 'More than four years, all in backend and AI engineering. I started as a Python Developer in March 2022, became a Senior Python Developer, then joined Openxcell in July 2025 and was promoted to Tech Lead within 3–4 months.',
    },
    {
      q: 'Have you led a team?',
      a: 'Yes. I currently lead 20 developers as Tech Lead on Kairos OS. I own the architecture across 12+ microservices, run design reviews, mentor junior developers, and am the client’s primary technical contact.',
    },
    {
      q: 'What results have you delivered?',
      a: 'AI voice agents that improved lead conversion by 25%. Async processing with Celery and Redis that reduced API latency by 40%. And 12+ microservices designed for Kairos OS, an enterprise platform built by a 20-developer team.',
    },
    {
      q: 'What AI projects have you built?',
      a: 'Real-time AI voice agents on Vapi.ai for real estate, insurance and solar campaigns. An email writer on LangChain and GPT-4 with persona and tone control and streamed responses. And a Document AI pipeline: OCR, ML classification, field extraction, and human review that keeps improving the model.',
    },
    {
      q: 'Are you open to opportunities?',
      a: "Yes. I'm based in Ahmedabad, India (IST, UTC+5:30) and happy to talk any time.",
    },
    {
      q: 'How do I reach you?',
      a: 'Email kishanpanchal0503@gmail.com or call +91 6356183766. The CV download, GitHub and LinkedIn links are in the contact section at the end of this page.',
    },
  ],
}

/**
 * Workspace scenes, in page order. Only the hero shows its form beside the
 * copy at full brightness; every later scene centres a larger, dimmer form
 * behind the copy so the text stays the focus.
 * Each scene names the particle form the 3D
 * stage morphs into, which side of the screen it sits on (1 right, -1 left,
 * 0 centre), its scale and brightness, and the two colours it blends between.
 * `spin` is how fast the form turns on its own (radians per second about the
 * vertical axis; 0 keeps it facing the viewer) and `roll` turns disc-shaped
 * forms about their own axis. `wave` (0..1) adds a rolling swell and
 * `sweep: 'radial'` makes the morph ripple out from the centre.
 * The first colour is also the UI accent while that scene is active.
 */
export const scenes = [
  { id: 'core', spin: 0.22, label: 'Core', form: 'core', side: 1, scale: 1.22, op: 1, a: '#2F6BFF', b: '#CFE2FF' },
  { id: 'profile', spin: 0.45, label: 'Model card', form: 'helix', side: 0, scale: 1.45, op: 0.5, a: '#18D6A0', b: '#E2FFF5' },
  { id: 'tools', spin: 0, label: 'Tool registry', form: 'neural net', side: 0, scale: 1.6, op: 0.42, a: '#FFB52E', b: '#FFF3D1' },
  { id: 'pipeline', spin: 0, label: 'Pipeline', form: 'pipeline', side: 0, scale: 1.5, op: 0.5, a: '#FF7A2F', b: '#FFE0C2' },
  { id: 'runs', spin: 0, wave: 1, sweep: 'radial', label: 'Run history', form: 'wave field', side: 0, scale: 1.55, op: 0.5, a: '#FF4D73', b: '#FFD6DF' },
  { id: 'kairos', spin: 0.2, label: 'Kairos OS', form: 'service cluster', side: 0, scale: 1.6, op: 0.45, a: '#3D8BFF', b: '#E1EDFF' },
  { id: 'agents', spin: 0.16, label: 'More runs', form: 'linked rings', side: 0, scale: 1.5, op: 0.42, a: '#18D6A0', b: '#E2FFF5' },
  { id: 'chat', spin: 0, roll: 0.16, label: 'Assistant', form: 'signal', side: 0, scale: 1.5, op: 0.42, a: '#FFB52E', b: '#FFF3D1' },
  { id: 'contact', label: 'Contact', form: 'galaxy', side: 0, scale: 2.5, op: 0.62, a: '#6FA2FF', b: '#FFFFFF' },
]

export const hero = {
  eyebrow: 'Tech Lead · Backend + AI',
  query: 'who is kishan panchal?',
  answer:
    'Tech Lead at Openxcell with 4+ years in backend and AI. Leads 20 developers on Kairos OS and designed its 12+ microservices. Works in FastAPI, LangChain and RAG.',
}

export const stats = [
  { value: 4, suffix: '+', label: 'years in backend and AI' },
  { value: 20, suffix: '', label: 'developers led as Tech Lead' },
  { value: 12, suffix: '+', label: 'microservices designed' },
  { value: 40, suffix: '%', label: 'lower API latency delivered' },
]

/** The pinned Pipeline scene: the stack described as one request. */
export const pipeline = [
  {
    title: 'Serve',
    body: 'FastAPI microservices behind REST APIs, each owning one job. On Kairos OS that means 12+ services running in Docker on Azure.',
  },
  {
    title: 'Orchestrate',
    body: 'LangChain coordinates the model calls, with prompts engineered for each step and responses streamed back as they generate.',
  },
  {
    title: 'Retrieve',
    body: 'RAG pipelines embed documents into pgvector and search them, so the model answers from real context. OCR and field extraction turn scanned documents into data.',
  },
  {
    title: 'Persist and queue',
    body: 'PostgreSQL stores results, Redis caches hot paths, and Celery moves slow work to the background. On one platform that cut API latency by 40%.',
  },
]
