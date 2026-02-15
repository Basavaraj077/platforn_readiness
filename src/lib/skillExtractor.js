/**
 * Heuristic skill extraction from JD text (case-insensitive).
 * No external APIs. Works offline.
 */

const SKILL_CATEGORIES = {
  'Core CS': ['DSA', 'OOP', 'DBMS', 'OS', 'Networks'],
  Languages: ['Java', 'Python', 'JavaScript', 'TypeScript', 'C', 'C++', 'C#', 'Go'],
  Web: ['React', 'Next.js', 'Node.js', 'Express', 'REST', 'GraphQL'],
  Data: ['SQL', 'MongoDB', 'PostgreSQL', 'MySQL', 'Redis'],
  'Cloud/DevOps': ['AWS', 'Azure', 'GCP', 'Docker', 'Kubernetes', 'CI/CD', 'Linux'],
  Testing: ['Selenium', 'Cypress', 'Playwright', 'JUnit', 'PyTest'],
}

function matchKeyword(text, kw) {
  const lower = text.toLowerCase()
  const k = kw.toLowerCase()
  // Avoid "C" matching "class", "react", etc.
  if (k === 'c') {
    return /\bc\b/.test(lower) || /\bc\s*\/\s*c\+\+/.test(lower)
  }
  if (k === 'go') {
    return /\bgo\b/.test(lower) || /\bgolang\b/.test(lower)
  }
  if (k.length <= 2) {
    return new RegExp(`\\b${k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(text)
  }
  return lower.includes(k)
}

export function extractSkills(jdText) {
  if (!jdText || typeof jdText !== 'string') {
    return { byCategory: {}, all: [], hasAny: false }
  }

  const text = jdText
  const byCategory = {}
  const all = []

  for (const [label, keywords] of Object.entries(SKILL_CATEGORIES)) {
    const found = []
    for (const kw of keywords) {
      if (matchKeyword(text, kw)) {
        if (!found.includes(kw)) {
          found.push(kw)
          all.push(kw)
        }
      }
    }
    if (found.length > 0) {
      byCategory[label] = found
    }
  }

  return {
    byCategory,
    all: [...new Set(all)],
    hasAny: all.length > 0,
  }
}

export function getSkillDisplay(extracted) {
  if (!extracted.hasAny) {
    return { byCategory: { 'General fresher stack': [] }, all: [], hasAny: false }
  }
  return extracted
}
