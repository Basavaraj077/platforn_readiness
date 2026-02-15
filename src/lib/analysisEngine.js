/**
 * Analysis engine: generates checklist, 7-day plan, questions, readiness score.
 * No external APIs. Template-based.
 */

import { extractSkills, getSkillDisplay } from './skillExtractor'
import { buildCompanyIntel } from './companyIntel'
import { buildRoundMapping } from './roundMapping'

// Base templates for rounds
const ROUND_1_BASE = [
  'Revise aptitude topics: ratios, percentages, time-speed-distance',
  'Practice logical reasoning and verbal ability',
  'Brush up basic CS fundamentals',
  'Review company background and values',
  'Prepare 2–3 questions to ask the interviewer',
  'Practice mental math and quick calculations',
  'Review common aptitude patterns',
  'Time yourself on sample tests',
]

const ROUND_2_BASE = [
  'Revise core data structures: arrays, linked lists, trees, graphs',
  'Practice 5–7 medium DSA problems',
  'Review time and space complexity concepts',
  'Revise DBMS: normalization, indexing, transactions',
  'Revise OS: processes, threads, scheduling, memory',
  'Revise Computer Networks: TCP/IP, HTTP, DNS',
  'Practice explaining your approach aloud',
  'Review system design basics if applicable',
]

const ROUND_3_BASE = [
  'Prepare 2–3 project stories with STAR format',
  'Align project tech stack with JD requirements',
  'Prepare code walkthrough for a recent project',
  'Review design patterns relevant to stack',
  'Prepare for debugging / live coding scenarios',
  'Review API design and best practices',
  'Prepare to discuss trade-offs in your projects',
  'Brush up on version control (Git) usage',
]

const ROUND_4_BASE = [
  'Prepare self-introduction (1–2 min)',
  'Prepare "Tell me about yourself"',
  'List 3 strengths with examples',
  'List 2 weaknesses and how you\'re improving',
  'Prepare "Why this company?" and "Why this role?"',
  'Prepare questions about team, growth, culture',
  'Review behavioral (STAR) for conflict, teamwork, leadership',
  'Prepare salary expectations if applicable',
]

// Skill-specific additions for Round 2 & 3
const SKILL_ROUND_ITEMS = {
  coreCS: [
    'Revise OOP principles: encapsulation, inheritance, polymorphism',
    'Practice DBMS query optimization and indexing',
  ],
  languages: [
    'Review language-specific best practices',
    'Prepare language fundamentals (memory, concurrency where applicable)',
  ],
  web: [
    'Revise React/Vue lifecycle and hooks',
    'Review REST vs GraphQL trade-offs',
    'Brush up on browser fundamentals and performance',
  ],
  data: [
    'Revise SQL joins, subqueries, aggregations',
    'Review NoSQL vs SQL use cases',
    'Prepare indexing and query optimization examples',
  ],
  cloudDevOps: [
    'Review AWS/Azure/GCP core services',
    'Revise Docker and Kubernetes basics',
    'Prepare CI/CD pipeline discussion',
  ],
  testing: [
    'Review unit testing principles',
    'Prepare test case design examples',
  ],
}

// 7-day plan template
const DAY_PLAN_TEMPLATE = [
  {
    days: 'Day 1–2',
    title: 'Basics + Core CS',
    items: [
      'Revise DBMS, OS, Networks fundamentals',
      'Brush up OOP and DSA basics',
      'Practice aptitude and reasoning',
    ],
  },
  {
    days: 'Day 3–4',
    title: 'DSA + Coding Practice',
    items: [
      'Solve 5–7 medium DSA problems',
      'Practice array, string, tree, graph problems',
      'Time yourself on mock coding rounds',
    ],
  },
  {
    days: 'Day 5',
    title: 'Project + Resume Alignment',
    items: [
      'Align projects with JD skills',
      'Prepare STAR stories for each project',
      'Update resume keywords to match JD',
    ],
  },
  {
    days: 'Day 6',
    title: 'Mock Interview Questions',
    items: [
      'Practice common tech interview questions',
      'Do a mock with a friend or recorder',
      'Practice explaining your approach clearly',
    ],
  },
  {
    days: 'Day 7',
    title: 'Revision + Weak Areas',
    items: [
      'Revise weak topics identified',
      'Light practice, avoid burnout',
      'Get good sleep before interview',
    ],
  },
]

// Skill-specific plan adaptations
const PLAN_SKILL_ADAPTATIONS = {
  web: {
    dayIndex: 1,
    extraItems: ['Revise React/Next.js or frontend stack', 'Review REST/GraphQL APIs'],
  },
  data: {
    dayIndex: 1,
    extraItems: ['Revise SQL and indexing', 'Practice query optimization'],
  },
  cloudDevOps: {
    dayIndex: 2,
    extraItems: ['Review Docker/K8s basics', 'Revise cloud services used'],
  },
  testing: {
    dayIndex: 2,
    extraItems: ['Review testing frameworks', 'Prepare test case examples'],
  },
}

// Question templates by skill
const QUESTION_TEMPLATES = {
  DSA: [
    'How would you optimize search in sorted data? Discuss time complexity.',
    'Explain when to use a hash map vs a tree. Trade-offs?',
    'How would you detect a cycle in a linked list?',
    'Explain BFS vs DFS. When would you prefer one over the other?',
    'How would you implement LRU cache?',
  ],
  SQL: [
    'Explain indexing and when it helps. What are B-tree indexes?',
    'Difference between INNER JOIN and LEFT JOIN? Give a use case.',
    'How would you optimize a slow SQL query?',
    'Explain database normalization. When is denormalization acceptable?',
  ],
  React: [
    'Explain state management options (useState, Context, Redux). When to use what?',
    'What is the virtual DOM? How does React reconciliation work?',
    'Explain useEffect dependencies. How to avoid infinite loops?',
    'Controlled vs uncontrolled components. Pros and cons?',
  ],
  JavaScript: [
    'Explain event loop and async behavior. Promises vs callbacks.',
    'What is closure? Give a practical example.',
    'Difference between var, let, and const. Temporal dead zone?',
  ],
  'Node.js': [
    'Explain the event-driven, non-blocking I/O model of Node.js.',
    'How does Node handle concurrency with a single thread?',
  ],
  'System Design': [
    'How would you design a URL shortener?',
    'How would you design a chat application?',
  ],
  OOP: [
    'Explain encapsulation, inheritance, and polymorphism with examples.',
    'When would you use composition over inheritance?',
  ],
  DBMS: [
    'Explain ACID properties. Why are they important?',
    'What is the difference between SQL and NoSQL? When to use each?',
  ],
  Docker: [
    'What is the difference between Docker image and container?',
    'Explain Docker networking. How do containers communicate?',
  ],
  AWS: [
    'Explain core AWS services: EC2, S3, Lambda. Use cases?',
    'How would you design a scalable system on AWS?',
  ],
  MongoDB: [
    'When would you choose MongoDB over a relational database?',
    'Explain MongoDB indexing and aggregation pipeline.',
  ],
  Python: [
    'What are Python decorators? Give a practical example.',
    'Explain list vs tuple. Mutability and when to use each?',
  ],
  Java: [
    'Explain Java collections hierarchy. ArrayList vs LinkedList?',
    'What is the difference between == and equals() in Java?',
  ],
  Kubernetes: [
    'What is a Kubernetes pod? How do you scale deployments?',
    'Explain Kubernetes services and when to use each type.',
  ],
  default: [
    'Walk me through a challenging project you worked on.',
    'How do you approach learning a new technology?',
    'Describe a time you debugged a complex issue.',
    'Tell me about yourself and your background.',
    'Why do you want to join this company?',
    'Describe a situation where you worked in a team under pressure.',
    'What are your strengths and weaknesses?',
    'How do you prioritize tasks when you have multiple deadlines?',
    'Explain a technical concept to a non-technical person. Give an example.',
    'What questions do you have for us?',
    'Where do you see yourself in 5 years?',
    'Describe a time you disagreed with a teammate. How did you resolve it?',
  ],
}

function pickQuestions(extracted, count = 10) {
  const questions = []
  const seen = new Set()

  // Map extracted skills to question keys
  const skillToKey = {
    'Core CS': ['DSA', 'OOP', 'DBMS'],
    'Languages': ['JavaScript', 'Java', 'Python', 'C++', 'TypeScript'],
    'Web': ['React', 'Node.js'],
    'Data': ['SQL', 'MongoDB'],
    'Cloud/DevOps': ['Docker', 'AWS', 'Kubernetes'],
    'Testing': [],
  }

  const all = extracted.all || []
  const byCat = extracted.byCategory || {}

  for (const cat of Object.keys(byCat)) {
    const skills = byCat[cat]
    for (const s of skills) {
      const key = Object.keys(QUESTION_TEMPLATES).find(
        (k) => k.toLowerCase() === s.toLowerCase()
      )
      if (key && QUESTION_TEMPLATES[key]) {
        for (const q of QUESTION_TEMPLATES[key]) {
          if (!seen.has(q) && questions.length < count) {
            seen.add(q)
            questions.push(q)
          }
        }
      }
    }
  }

  // Add category-based questions
  for (const [cat, keys] of Object.entries(skillToKey)) {
    if (byCat[cat]) {
      for (const k of keys) {
        if (QUESTION_TEMPLATES[k]) {
          for (const q of QUESTION_TEMPLATES[k]) {
            if (!seen.has(q) && questions.length < count) {
              seen.add(q)
              questions.push(q)
            }
          }
        }
      }
    }
  }

  // Fill with defaults
  for (const q of QUESTION_TEMPLATES.default) {
    if (questions.length >= count) break
    if (!seen.has(q)) {
      seen.add(q)
      questions.push(q)
    }
  }

  return questions.slice(0, count)
}

function buildChecklist(extracted) {
  const hasCoreCS = !!extracted.byCategory?.['Core CS']
  const hasWeb = !!extracted.byCategory?.['Web']
  const hasData = !!extracted.byCategory?.['Data']
  const hasCloud = !!extracted.byCategory?.['Cloud/DevOps']
  const hasTesting = !!extracted.byCategory?.['Testing']
  const hasLang = !!extracted.byCategory?.['Languages']

  const r1 = [...ROUND_1_BASE].slice(0, 6)
  const r2 = [...ROUND_2_BASE]
  if (hasCoreCS) r2.push(...SKILL_ROUND_ITEMS.coreCS)
  if (hasLang) r2.push(...SKILL_ROUND_ITEMS.languages)
  if (hasData) r2.push(...SKILL_ROUND_ITEMS.data)
  if (hasCloud) r2.push(...SKILL_ROUND_ITEMS.cloudDevOps)
  if (hasTesting) r2.push(...SKILL_ROUND_ITEMS.testing)
  const r2Final = r2.slice(0, 8)

  const r3 = [...ROUND_3_BASE]
  if (hasWeb) r3.push(...SKILL_ROUND_ITEMS.web)
  const r3Final = r3.slice(0, 8)

  const r4 = [...ROUND_4_BASE].slice(0, 6)

  return [
    { round: 'Round 1: Aptitude / Basics', items: r1 },
    { round: 'Round 2: DSA + Core CS', items: r2Final },
    { round: 'Round 3: Tech Interview (Projects + Stack)', items: r3Final },
    { round: 'Round 4: Managerial / HR', items: r4 },
  ]
}

function build7DayPlan(extracted) {
  const plan = DAY_PLAN_TEMPLATE.map((p) => ({ ...p, items: [...p.items] }))

  if (extracted.byCategory?.['Web']) {
    const a = PLAN_SKILL_ADAPTATIONS.web
    plan[a.dayIndex].items.push(...a.extraItems)
  }
  if (extracted.byCategory?.['Data']) {
    const a = PLAN_SKILL_ADAPTATIONS.data
    plan[a.dayIndex].items.push(...a.extraItems)
  }
  if (extracted.byCategory?.['Cloud/DevOps']) {
    const a = PLAN_SKILL_ADAPTATIONS.cloudDevOps
    plan[a.dayIndex].items.push(...a.extraItems)
  }
  if (extracted.byCategory?.['Testing']) {
    const a = PLAN_SKILL_ADAPTATIONS.testing
    plan[a.dayIndex].items.push(...a.extraItems)
  }

  return plan
}

export function computeReadinessScore({ company, role, jdText }) {
  let score = 35

  const extracted = extractSkills(jdText || '')
  const categoryCount = Object.keys(extracted.byCategory || {}).length
  score += Math.min(categoryCount * 5, 30)

  if (company && String(company).trim().length > 0) score += 10
  if (role && String(role).trim().length > 0) score += 10
  if (jdText && String(jdText).length > 800) score += 10

  return Math.min(score, 100)
}

export function runAnalysis(company, role, jdText) {
  const extracted = extractSkills(jdText)
  const skillDisplay = getSkillDisplay(extracted)

  const checklist = buildChecklist(skillDisplay)
  const plan = build7DayPlan(skillDisplay)
  const questions = pickQuestions(skillDisplay, 10)
  const readinessScore = computeReadinessScore({ company, role, jdText })
  const companyIntel = buildCompanyIntel(company, jdText)
  const roundMapping = companyIntel?.size
    ? buildRoundMapping(companyIntel.size, skillDisplay)
    : buildRoundMapping('startup', skillDisplay)

  return {
    extractedSkills: skillDisplay,
    checklist,
    plan,
    questions,
    readinessScore,
    companyIntel,
    roundMapping,
  }
}
