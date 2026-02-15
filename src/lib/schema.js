/**
 * Standardized analysis entry schema, validation, and normalization.
 */

const CATEGORY_MAP = {
  'Core CS': 'coreCS',
  Languages: 'languages',
  Web: 'web',
  Data: 'data',
  'Cloud/DevOps': 'cloud',
  Testing: 'testing',
}

const DEFAULT_OTHER_SKILLS = ['Communication', 'Problem solving', 'Basic coding', 'Projects']

export const EMPTY_EXTRACTED_SKILLS = {
  coreCS: [],
  languages: [],
  web: [],
  data: [],
  cloud: [],
  testing: [],
  other: [...DEFAULT_OTHER_SKILLS],
}

function toSchemaExtractedSkills(extracted) {
  const schema = {
    coreCS: [],
    languages: [],
    web: [],
    data: [],
    cloud: [],
    testing: [],
    other: [],
  }
  const byCat = extracted?.byCategory || {}
  let hasAny = false

  for (const [label, skills] of Object.entries(byCat)) {
    const key = CATEGORY_MAP[label] || 'other'
    const arr = Array.isArray(skills) ? skills : []
    if (key === 'other') {
      schema.other = arr.length > 0 ? arr : [...DEFAULT_OTHER_SKILLS]
    } else {
      schema[key] = arr
      if (arr.length > 0) hasAny = true
    }
  }

  if (!hasAny && (extracted?.all?.length ?? 0) === 0) {
    schema.other = [...DEFAULT_OTHER_SKILLS]
  }

  return schema
}

function toSchemaRoundMapping(rounds) {
  if (!Array.isArray(rounds)) return []
  return rounds.map((r) => ({
    roundTitle: r.roundTitle || (r.round && r.title ? `${r.round}: ${r.title}` : r.round || r.title || ''),
    focusAreas: Array.isArray(r.focusAreas) ? r.focusAreas : [],
    whyItMatters: r.whyItMatters || r.whyMatters || '',
  }))
}

function toSchemaChecklist(checklist) {
  if (!Array.isArray(checklist)) return []
  return checklist.map((c) => ({
    roundTitle: c.roundTitle || c.round || '',
    items: Array.isArray(c.items) ? c.items : [],
  }))
}

function toSchemaPlan7Days(plan) {
  if (!Array.isArray(plan)) return []
  return plan.map((p) => ({
    day: p.day || p.days || '',
    focus: p.focus || p.title || '',
    tasks: Array.isArray(p.tasks) ? p.tasks : (Array.isArray(p.items) ? p.items : []),
  }))
}

export function normalizeToSchema(analysisResult, company, role, jdText) {
  const baseScore = analysisResult.readinessScore ?? 0
  const extracted = toSchemaExtractedSkills(analysisResult.extractedSkills)
  const now = new Date().toISOString()

  const skillConfidenceMap = {}
  const allSkills = [
    ...(extracted.coreCS || []),
    ...(extracted.languages || []),
    ...(extracted.web || []),
    ...(extracted.data || []),
    ...(extracted.cloud || []),
    ...(extracted.testing || []),
    ...(extracted.other || []),
  ]
  for (const s of allSkills) {
    skillConfidenceMap[s] = 'practice'
  }

  let roundMapping = analysisResult.roundMapping
  if (roundMapping && roundMapping[0] && !roundMapping[0].roundTitle) {
    roundMapping = roundMapping.map((r) => ({
      roundTitle: r.round && r.title ? `${r.round}: ${r.title}` : r.round || r.title || '',
      focusAreas: r.focusAreas || [],
      whyItMatters: r.whyMatters || r.whyItMatters || '',
    }))
  } else {
    roundMapping = toSchemaRoundMapping(roundMapping)
  }

  let checklist = analysisResult.checklist
  if (checklist && checklist[0] && !checklist[0].roundTitle) {
    checklist = checklist.map((c) => ({
      roundTitle: c.round || '',
      items: c.items || [],
    }))
  } else {
    checklist = toSchemaChecklist(checklist)
  }

  let plan7Days = analysisResult.plan
  if (plan7Days && plan7Days[0] && plan7Days[0].days !== undefined) {
    plan7Days = plan7Days.map((p) => ({
      day: p.days || '',
      focus: p.title || '',
      tasks: p.items || [],
    }))
  } else {
    plan7Days = toSchemaPlan7Days(plan7Days)
  }

  return {
    id: undefined,
    createdAt: now,
    updatedAt: now,
    company: String(company || '').trim() || '',
    role: String(role || '').trim() || '',
    jdText: String(jdText || ''),
    extractedSkills: extracted,
    roundMapping,
    checklist,
    plan7Days,
    questions: Array.isArray(analysisResult.questions) ? analysisResult.questions : [],
    baseScore,
    skillConfidenceMap,
    finalScore: baseScore,
    companyIntel: analysisResult.companyIntel || undefined,
  }
}

/** Convert schema entry to display format for Results/History (backwards compat) */
export function normalizeFromSchema(entry) {
  if (!entry) return null

  if (entry.extractedSkills?.byCategory) {
    return entry
  }

  const es = entry.extractedSkills || EMPTY_EXTRACTED_SKILLS
  const byCategory = {}
  const catLabelMap = {
    coreCS: 'Core CS',
    languages: 'Languages',
    web: 'Web',
    data: 'Data',
    cloud: 'Cloud/DevOps',
    testing: 'Testing',
    other: 'Other',
  }
  for (const [key, arr] of Object.entries(es)) {
    if (Array.isArray(arr) && arr.length > 0) {
      byCategory[catLabelMap[key] || key] = arr
    }
  }
  const all = [
    ...(es.coreCS || []),
    ...(es.languages || []),
    ...(es.web || []),
    ...(es.data || []),
    ...(es.cloud || []),
    ...(es.testing || []),
    ...(es.other || []),
  ]

  return {
    ...entry,
    company: entry.company ?? '',
    role: entry.role ?? '',
    baseScore: entry.baseScore ?? entry.readinessScore,
    extractedSkills: {
      byCategory,
      all: [...new Set(all)],
      hasAny: all.length > 0,
    },
    checklist: (entry.checklist || []).map((c) => ({
      round: c.roundTitle || c.round,
      items: c.items || [],
    })),
    plan: (entry.plan7Days || entry.plan || []).map((p) => ({
      days: p.day || p.days,
      title: p.focus || p.title,
      items: p.tasks || p.items || [],
    })),
    roundMapping: (entry.roundMapping || []).map((r) => ({
      round: r.roundTitle?.split(':')[0] || r.round,
      title: r.roundTitle?.includes(':') ? r.roundTitle.split(':').slice(1).join(':').trim() : r.title,
      whyMatters: r.whyItMatters || r.whyMatters,
    })),
    questions: entry.questions || [],
    readinessScore: entry.baseScore ?? entry.readinessScore,
  }
}

export function validateEntry(entry) {
  if (!entry || typeof entry !== 'object') return { valid: false, error: 'Invalid entry' }
  if (!entry.jdText || typeof entry.jdText !== 'string') return { valid: false, error: 'Missing jdText' }
  if (!entry.id || typeof entry.id !== 'string') return { valid: false, error: 'Missing id' }
  return { valid: true }
}
