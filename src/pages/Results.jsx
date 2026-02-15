import { useSearchParams, Link } from 'react-router-dom'
import { useMemo, useState, useEffect, useCallback } from 'react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../components/ui/card'
import { getById, getAll, updateEntry } from '../lib/storage'
import {
  Tag,
  CheckSquare,
  Calendar,
  HelpCircle,
  TrendingUp,
  ArrowLeft,
  Copy,
  Download,
  ChevronRight,
  Check,
  Building2,
  GitBranch,
  Info,
} from 'lucide-react'
import { buildCompanyIntel } from '../lib/companyIntel'
import { buildRoundMapping } from '../lib/roundMapping'
import { normalizeFromSchema } from '../lib/schema'

function collectAllSkills(byCat, hasExtractedSkills) {
  const skills = []
  for (const [, arr] of Object.entries(byCat || {})) {
    for (const s of arr || []) skills.push(s)
  }
  if (!hasExtractedSkills && skills.length === 0) {
    skills.push('General fresher stack')
  }
  return [...new Set(skills)]
}

function computeLiveScore(baseScore, skillConfidenceMap, allSkills) {
  let delta = 0
  for (const s of allSkills) {
    const v = skillConfidenceMap[s]
    if (v === 'know') delta += 2
    else delta -= 2
  }
  return Math.max(0, Math.min(100, (baseScore ?? 0) + delta))
}

export default function Results() {
  const [searchParams] = useSearchParams()
  const id = searchParams.get('id')

  const rawEntry = useMemo(() => {
    if (id) return getById(id)
    const { entries } = getAll()
    return entries.length > 0 ? entries[0] : null
  }, [id])

  const entry = useMemo(() => normalizeFromSchema(rawEntry), [rawEntry])

  const byCat = entry?.extractedSkills?.byCategory || {}
  const hasExtractedSkills = !!entry?.extractedSkills?.all?.length
  const allSkills = useMemo(
    () => collectAllSkills(byCat, hasExtractedSkills),
    [byCat, hasExtractedSkills]
  )

  const [skillConfidenceMap, setSkillConfidenceMap] = useState({})
  const [copied, setCopied] = useState(null)

  useEffect(() => {
    const map = { ...(entry?.skillConfidenceMap || {}) }
    for (const s of allSkills) {
      if (map[s] === undefined) map[s] = 'practice'
    }
    setSkillConfidenceMap(map)
  }, [entry?.id, entry?.skillConfidenceMap, allSkills.join(',')])

  const baseScore = entry?.baseScore ?? entry?.readinessScore ?? 0
  const liveScore = computeLiveScore(baseScore, skillConfidenceMap, allSkills)

  const persistConfidence = useCallback(
    (next) => {
      setSkillConfidenceMap(next)
      if (entry?.id) {
        const delta = allSkills.reduce((d, s) => {
          const v = next[s]
          return d + (v === 'know' ? 2 : -2)
        }, 0)
        const finalScore = Math.max(0, Math.min(100, baseScore + delta))
        updateEntry(entry.id, {
          skillConfidenceMap: next,
          finalScore,
        })
      }
    },
    [entry?.id, baseScore, allSkills]
  )

  const toggleSkill = useCallback(
    (skill) => {
      const current = skillConfidenceMap[skill] || 'practice'
      const next = { ...skillConfidenceMap, [skill]: current === 'know' ? 'practice' : 'know' }
      persistConfidence(next)
    },
    [skillConfidenceMap, persistConfidence]
  )

  const companyIntel = useMemo(() => {
    if (entry?.companyIntel) return entry.companyIntel
    const c = entry?.company
    if (!c || String(c).toLowerCase().trim() === 'unknown') return null
    return buildCompanyIntel(c, entry?.jdText)
  }, [entry?.companyIntel, entry?.company, entry?.jdText])

  const roundMapping = useMemo(() => {
    if (entry?.roundMapping?.length) return entry.roundMapping
    const size = companyIntel?.size || 'startup'
    return buildRoundMapping(size, entry?.extractedSkills)
  }, [entry?.roundMapping, entry?.extractedSkills, companyIntel?.size])

  const weakSkills = useMemo(
    () =>
      allSkills
        .filter((s) => (skillConfidenceMap[s] || 'practice') === 'practice')
        .slice(0, 3),
    [allSkills, skillConfidenceMap]
  )

  const copyToClipboard = async (text, key) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(key)
      setTimeout(() => setCopied(null), 1500)
    } catch (e) {
      console.warn('Copy failed:', e)
    }
  }

  const copy7DayPlan = () => {
    const lines = (entry?.plan || []).map(
      (p) =>
        `${p.days} – ${p.title}\n${(p.items || []).map((i) => `  • ${i}`).join('\n')}`
    )
    copyToClipboard(lines.join('\n\n'), 'plan')
  }

  const copyRoundChecklist = () => {
    const lines = (entry?.checklist || []).map(
      (r) =>
        `${r.round}\n${(r.items || []).map((i) => `  □ ${i}`).join('\n')}`
    )
    copyToClipboard(lines.join('\n\n'), 'checklist')
  }

  const copyQuestions = () => {
    const lines = (entry?.questions || []).map((q, i) => `${i + 1}. ${q}`)
    copyToClipboard(lines.join('\n'), 'questions')
  }

  const downloadTxt = () => {
    const sections = []
    sections.push(`${entry?.company || 'Company'} – ${entry?.role || 'Role'}`)
    sections.push('')
    sections.push('=== READINESS SCORE ===')
    sections.push(`${liveScore}/100`)
    sections.push('')
    sections.push('=== KEY SKILLS ===')
    for (const [cat, skills] of Object.entries(byCat)) {
      sections.push(`${cat}: ${(skills || []).join(', ')}`)
    }
    sections.push('')
    sections.push('=== ROUND-WISE CHECKLIST ===')
    for (const r of entry?.checklist || []) {
      sections.push(`${r.round}`)
      for (const i of r.items || []) sections.push(`  □ ${i}`)
      sections.push('')
    }
    sections.push('=== 7-DAY PLAN ===')
    for (const p of entry?.plan || []) {
      sections.push(`${p.days} – ${p.title}`)
      for (const i of p.items || []) sections.push(`  • ${i}`)
      sections.push('')
    }
    sections.push('=== 10 LIKELY QUESTIONS ===')
    for (let i = 0; i < (entry?.questions || []).length; i++) {
      sections.push(`${i + 1}. ${entry.questions[i]}`)
    }
    const blob = new Blob([sections.join('\n')], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `placement-prep-${(entry?.company || 'analysis').replace(/\s+/g, '-')}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  if (!entry) {
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-slate-900">Results</h2>
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-slate-600 mb-4">No analysis found. Analyze a JD first.</p>
            <Link
              to="/dashboard/analyze"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white bg-primary hover:bg-primary-hover transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Go to Analyze JD
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  const {
    company,
    role,
    extractedSkills,
    checklist,
    plan,
    questions,
  } = entry

  const CIRCLE_R = 72
  const CIRCUMFERENCE = 2 * Math.PI * CIRCLE_R
  const strokeOffset = CIRCUMFERENCE * (1 - liveScore / 100)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <h2 className="text-2xl font-bold text-slate-900">
          {company || 'Unknown'} — {role || 'Unknown'}
        </h2>
        <Link
          to="/dashboard/history"
          className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-primary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          View History
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Readiness Score - Live */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              Readiness Score
            </CardTitle>
            <CardDescription>Updates with your skill self-assessment</CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center">
            <div className="relative inline-block">
              <svg width="180" height="180" className="-rotate-90">
                <circle
                  cx="90"
                  cy="90"
                  r={CIRCLE_R}
                  fill="none"
                  stroke="hsl(220 13% 91%)"
                  strokeWidth="10"
                />
                <circle
                  cx="90"
                  cy="90"
                  r={CIRCLE_R}
                  fill="none"
                  stroke="hsl(245, 58%, 51%)"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={CIRCUMFERENCE}
                  strokeDashoffset={strokeOffset}
                  className="transition-all duration-500 ease-out"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-bold text-slate-900">{liveScore}</span>
                <span className="text-xs text-slate-500">/ 100</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Key Skills Extracted - Interactive */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Tag className="w-5 h-5 text-primary" />
              Key Skills Extracted
            </CardTitle>
            <CardDescription>Click a skill to toggle &quot;I know this&quot; / &quot;Need practice&quot;</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {Object.entries(byCat).map(([cat, skills]) =>
                (skills || []).map((s) => {
                  const status = skillConfidenceMap[s] || 'practice'
                  const isKnow = status === 'know'
                  return (
                    <button
                      key={`${cat}-${s}`}
                      type="button"
                      onClick={() => toggleSkill(s)}
                      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                        isKnow
                          ? 'bg-emerald-500/15 text-emerald-700 border-emerald-500/30'
                          : 'bg-amber-500/15 text-amber-700 border-amber-500/30'
                      }`}
                    >
                      {s}
                      <span className="text-xs opacity-80">
                        {isKnow ? 'I know this' : 'Need practice'}
                      </span>
                    </button>
                  )
                })
              )}
              {!extractedSkills?.all?.length && (() => {
                const generalSkill = 'General fresher stack'
                const status = skillConfidenceMap[generalSkill] || 'practice'
                const isKnow = status === 'know'
                return (
                  <button
                    type="button"
                    onClick={() => toggleSkill(generalSkill)}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                      isKnow
                        ? 'bg-emerald-500/15 text-emerald-700 border-emerald-500/30'
                        : 'bg-amber-500/15 text-amber-700 border-amber-500/30'
                    }`}
                  >
                    {generalSkill}
                    <span className="text-xs opacity-80">
                      {isKnow ? 'I know this' : 'Need practice'}
                    </span>
                  </button>
                )
              })()}
            </div>
            {Object.keys(byCat).length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5 text-xs text-slate-500">
                {Object.keys(byCat).map((c) => (
                  <span key={c} className="px-2 py-0.5 rounded bg-slate-100">
                    {c}
                  </span>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Company Intel - only when company provided */}
        {companyIntel && (
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-primary" />
                Company Intel
              </CardTitle>
              <CardDescription className="flex items-center gap-1.5">
                <Info className="w-4 h-4" />
                Demo Mode: Company intel generated heuristically.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Company</p>
                  <p className="font-semibold text-slate-900">{companyIntel.company}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Industry</p>
                  <p className="font-semibold text-slate-900">{companyIntel.industry}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Estimated Size</p>
                  <p className="font-semibold text-slate-900">{companyIntel.sizeLabel}</p>
                </div>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">Typical Hiring Focus</p>
                <p className="text-sm text-slate-700">{companyIntel.typicalHiringFocus}</p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Round Mapping - vertical timeline */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <GitBranch className="w-5 h-5 text-primary" />
              Expected Round Flow
            </CardTitle>
            <CardDescription>
              Based on company size and detected skills
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="relative">
              <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-slate-200" />
              <ul className="space-y-6">
                {(roundMapping || []).map((r, i) => (
                  <li key={i} className="relative flex gap-4 pl-10">
                    <div className="absolute left-2.5 top-1.5 w-3 h-3 rounded-full bg-primary border-2 border-white shadow-sm" />
                    <div className="flex-1 pb-2">
                      <p className="font-semibold text-slate-900">
                        {r.round}: {r.title}
                      </p>
                      <p className="text-sm text-slate-600 mt-1">{r.whyMatters}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* Round-wise Checklist */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-start justify-between gap-4">
            <div>
              <CardTitle className="flex items-center gap-2">
                <CheckSquare className="w-5 h-5 text-primary" />
                Round-wise Preparation Checklist
              </CardTitle>
            </div>
            <button
              type="button"
              onClick={copyRoundChecklist}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors shrink-0"
            >
              {copied === 'checklist' ? (
                <Check className="w-4 h-4 text-emerald-600" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
              Copy checklist
            </button>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {(checklist || []).map((r) => (
                <div key={r.round}>
                  <h4 className="font-semibold text-slate-900 mb-2">{r.round}</h4>
                  <ul className="space-y-1.5">
                    {(r.items || []).map((item, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-slate-600">
                        <span className="text-primary mt-0.5">□</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* 7-Day Plan */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-start justify-between gap-4">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-primary" />
                7-Day Preparation Plan
              </CardTitle>
            </div>
            <button
              type="button"
              onClick={copy7DayPlan}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors shrink-0"
            >
              {copied === 'plan' ? (
                <Check className="w-4 h-4 text-emerald-600" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
              Copy 7-day plan
            </button>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {(plan || []).map((p, i) => (
                <div
                  key={i}
                  className="p-4 rounded-lg border border-slate-200 bg-slate-50/50"
                >
                  <p className="font-medium text-primary text-sm">{p.days}</p>
                  <p className="font-semibold text-slate-900 mb-2">{p.title}</p>
                  <ul className="space-y-1 text-sm text-slate-600">
                    {(p.items || []).map((item, j) => (
                      <li key={j}>• {item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* 10 Likely Questions */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-start justify-between gap-4">
            <div>
              <CardTitle className="flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-primary" />
                10 Likely Interview Questions
              </CardTitle>
            </div>
            <button
              type="button"
              onClick={copyQuestions}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors shrink-0"
            >
              {copied === 'questions' ? (
                <Check className="w-4 h-4 text-emerald-600" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
              Copy questions
            </button>
          </CardHeader>
          <CardContent>
            <ol className="space-y-2 list-decimal list-inside text-slate-700">
              {(questions || []).map((q, i) => (
                <li key={i} className="pl-1">
                  {q}
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>

        {/* Export + Action Next */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Export &amp; Next Steps</CardTitle>
            <CardDescription>Download or copy content, then take action</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={copy7DayPlan}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
              >
                <Copy className="w-4 h-4" />
                Copy 7-day plan
              </button>
              <button
                type="button"
                onClick={copyRoundChecklist}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
              >
                <Copy className="w-4 h-4" />
                Copy round checklist
              </button>
              <button
                type="button"
                onClick={copyQuestions}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
              >
                <Copy className="w-4 h-4" />
                Copy 10 questions
              </button>
              <button
                type="button"
                onClick={downloadTxt}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-primary text-white hover:bg-primary-hover transition-colors"
              >
                <Download className="w-4 h-4" />
                Download as TXT
              </button>
            </div>

            {/* Action Next box */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
              <h4 className="font-semibold text-slate-900 mb-2">Action Next</h4>
              {weakSkills.length > 0 ? (
                <>
                  <p className="text-sm text-slate-600 mb-2">
                    Top skills to practice:
                  </p>
                  <ul className="flex flex-wrap gap-2 mb-3">
                    {weakSkills.map((s) => (
                      <li
                        key={s}
                        className="px-3 py-1 rounded-full text-sm bg-amber-500/15 text-amber-700 border border-amber-500/30"
                      >
                        {s}
                      </li>
                    ))}
                  </ul>
                  <p className="text-sm text-slate-700">
                    <span className="font-medium text-primary">Start Day 1 plan now.</span>
                  </p>
                </>
              ) : allSkills.length === 0 ? (
                <p className="text-sm text-slate-700">
                  <span className="font-medium text-primary">Start Day 1 plan now.</span>
                </p>
              ) : (
                <p className="text-sm text-slate-600">
                  All skills marked as known. Keep revising and practice mock interviews.
                </p>
              )}
              <Link
                to="/dashboard/practice"
                className="inline-flex items-center gap-1 mt-2 text-sm font-medium text-primary hover:underline"
              >
                Go to Practice <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
