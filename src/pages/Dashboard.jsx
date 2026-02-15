import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '../components/ui/card'
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
} from 'recharts'
import { Play, BarChart2 } from 'lucide-react'
import { getAll } from '../lib/storage'
import { normalizeFromSchema } from '../lib/schema'

const MAX_SCORE = 100
const CIRCLE_R = 90
const CIRCLE_CX = 100
const CIRCLE_CY = 100
const CIRCUMFERENCE = 2 * Math.PI * CIRCLE_R

function computeLiveScore(baseScore, skillConfidenceMap, allSkills) {
  let delta = 0
  for (const s of allSkills) {
    const v = skillConfidenceMap[s]
    if (v === 'know') delta += 2
    else delta -= 2
  }
  return Math.max(0, Math.min(100, (baseScore ?? 0) + delta))
}

function buildRadarFromEntry(entry) {
  const es = entry?.extractedSkills
  const map = entry?.skillConfidenceMap || {}
  const byCat = es?.byCategory || {}
  const radar = []
  const catLabels = { 'Core CS': 'Core CS', Languages: 'Languages', Web: 'Web', Data: 'Data', 'Cloud/DevOps': 'Cloud', Other: 'Other' }
  for (const [cat, skills] of Object.entries(byCat)) {
    const arr = skills || []
    if (arr.length === 0) continue
    let sum = 0
    for (const s of arr) {
      sum += map[s] === 'know' ? 85 : 60
    }
    const value = Math.round(sum / arr.length)
    radar.push({ skill: catLabels[cat] || cat, value, fullMark: 100 })
  }
  if (radar.length < 3) {
    const fallback = [
      { skill: 'DSA', value: 75, fullMark: 100 },
      { skill: 'Core CS', value: 70, fullMark: 100 },
      { skill: 'Communication', value: 80, fullMark: 100 },
      { skill: 'Resume', value: 85, fullMark: 100 },
      { skill: 'Aptitude', value: 70, fullMark: 100 },
    ]
    return radar.length > 0 ? radar : fallback
  }
  return radar
}

// Weekly goals - which days have activity
const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const ACTIVE_DAYS = [true, true, true, true, false, false, false] // Mon-Thu active

// Upcoming assessments
const ASSESSMENTS = [
  { title: 'DSA Mock Test', when: 'Tomorrow, 10:00 AM' },
  { title: 'System Design Review', when: 'Wed, 2:00 PM' },
  { title: 'HR Interview Prep', when: 'Friday, 11:00 AM' },
]

const FALLBACK_SKILL_DATA = [
  { skill: 'DSA', value: 75, fullMark: 100 },
  { skill: 'System Design', value: 60, fullMark: 100 },
  { skill: 'Communication', value: 80, fullMark: 100 },
  { skill: 'Resume', value: 85, fullMark: 100 },
  { skill: 'Aptitude', value: 70, fullMark: 100 },
]

export default function Dashboard() {
  const { readinessScore, skillData, hasAnalysis } = useMemo(() => {
    const { entries } = getAll()
    const latest = entries[0]
    if (!latest) {
      return {
        readinessScore: 72,
        skillData: FALLBACK_SKILL_DATA,
        hasAnalysis: false,
      }
    }
    const normalized = normalizeFromSchema(latest)
    const byCat = normalized?.extractedSkills?.byCategory || {}
    const allSkills = []
    for (const arr of Object.values(byCat)) {
      for (const s of arr || []) allSkills.push(s)
    }
    const baseScore = latest.baseScore ?? latest.readinessScore ?? 72
    const map = latest.skillConfidenceMap || {}
    const score = computeLiveScore(baseScore, map, allSkills)
    const radar = buildRadarFromEntry(normalized)
    return {
      readinessScore: score,
      skillData: radar,
      hasAnalysis: true,
    }
  }, [])

  const strokeOffset = CIRCUMFERENCE * (1 - readinessScore / MAX_SCORE)

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-900">Dashboard</h2>
      <p className="text-slate-600">Overview of your placement readiness</p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Overall Readiness */}
        <Card>
          <CardHeader>
            <CardTitle>Overall Readiness</CardTitle>
            <CardDescription>Your placement readiness score</CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center">
            <div className="relative inline-block">
              <svg width="200" height="200" className="-rotate-90">
                <circle
                  cx={CIRCLE_CX}
                  cy={CIRCLE_CY}
                  r={CIRCLE_R}
                  fill="none"
                  stroke="hsl(220 13% 91%)"
                  strokeWidth="12"
                />
                <circle
                  cx={CIRCLE_CX}
                  cy={CIRCLE_CY}
                  r={CIRCLE_R}
                  fill="none"
                  stroke="hsl(245, 58%, 51%)"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={CIRCUMFERENCE}
                  strokeDashoffset={strokeOffset}
                  className="transition-all duration-1000 ease-out"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-4xl font-bold text-slate-900">{readinessScore}</span>
                <span className="text-sm text-slate-500">Readiness Score</span>
              </div>
            </div>
          </CardContent>
          {hasAnalysis && (
            <CardFooter>
              <Link
                to="/dashboard/results"
                className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
              >
                <BarChart2 className="w-4 h-4" />
                View full analysis
              </Link>
            </CardFooter>
          )}
        </Card>

        {/* Skill Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>Skill Breakdown</CardTitle>
            <CardDescription>Scores across key areas</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={skillData}>
                  <PolarGrid stroke="hsl(220 13% 91%)" />
                  <PolarAngleAxis
                    dataKey="skill"
                    tick={{ fill: 'hsl(215 16% 47%)', fontSize: 11 }}
                  />
                  <PolarRadiusAxis
                    angle={90}
                    domain={[0, 100]}
                    tick={{ fill: 'hsl(215 16% 47%)', fontSize: 10 }}
                  />
                  <Radar
                    name="Score"
                    dataKey="value"
                    stroke="hsl(245, 58%, 51%)"
                    fill="hsl(245, 58%, 51%)"
                    fillOpacity={0.3}
                    strokeWidth={2}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
          {hasAnalysis && (
            <CardFooter>
              <Link
                to="/dashboard/results"
                className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
              >
                <BarChart2 className="w-4 h-4" />
                View skill details
              </Link>
            </CardFooter>
          )}
        </Card>

        {/* Continue Practice */}
        <Card>
          <CardHeader>
            <CardTitle>Continue Practice</CardTitle>
            <CardDescription>Pick up where you left off</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="font-medium text-slate-900 mb-3">Dynamic Programming</p>
            <div className="space-y-2 mb-4">
              <div className="flex justify-between text-sm text-slate-500">
                <span>Progress</span>
                <span>3/10 completed</span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-500"
                  style={{ width: '30%' }}
                />
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <button
              type="button"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white bg-primary hover:bg-primary-hover transition-colors"
            >
              <Play className="w-4 h-4" />
              Continue
            </button>
          </CardFooter>
        </Card>

        {/* Weekly Goals */}
        <Card>
          <CardHeader>
            <CardTitle>Weekly Goals</CardTitle>
            <CardDescription>Problems solved this week</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-slate-500 mb-2">
                Problems Solved: <span className="font-medium text-slate-900">12/20</span> this week
              </p>
              <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-500"
                  style={{ width: '60%' }}
                />
              </div>
            </div>
            <div className="flex items-center justify-between gap-1">
              {WEEK_DAYS.map((day, i) => (
                <div
                  key={day}
                  className="flex flex-col items-center gap-1.5 flex-1"
                >
                  <div
                    className={`w-7 h-7 rounded-full border-2 flex-shrink-0 transition-colors ${
                      ACTIVE_DAYS[i]
                        ? 'bg-primary border-primary'
                        : 'bg-transparent border-slate-200'
                    }`}
                  />
                  <span className="text-xs text-slate-500">{day}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Upcoming Assessments - spans full width on 2-col layout */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Upcoming Assessments</CardTitle>
            <CardDescription>Scheduled tests and reviews</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {ASSESSMENTS.map((item) => (
                <li
                  key={item.title}
                  className="flex items-center justify-between py-3 border-b border-slate-100 last:border-0 last:pb-0 first:pt-0"
                >
                  <div>
                    <p className="font-medium text-slate-900">{item.title}</p>
                    <p className="text-sm text-slate-500">{item.when}</p>
                  </div>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
