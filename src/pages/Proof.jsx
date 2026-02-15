import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../components/ui/card'
import {
  getProofState,
  setProofState,
  setStepCompleted,
  setLinks,
  validateUrl,
  allStepsCompleted,
  allLinksProvided,
  isShipped,
  getFinalSubmissionText,
  STEP_ITEMS,
} from '../lib/proofStorage'
import { isAllPassed } from '../lib/testChecklistStorage'
import {
  CheckCircle2,
  Circle,
  Copy,
  Check,
  Package,
  Link as LinkIcon,
} from 'lucide-react'

export default function Proof() {
  const [state, setState] = useState(null)
  const [mounted, setMounted] = useState(false)
  const [copied, setCopied] = useState(false)
  const [errors, setErrors] = useState({ lovableLink: '', githubLink: '', deployedLink: '' })

  useEffect(() => {
    setState(getProofState())
    setMounted(true)
  }, [])

  const stepsDone = state ? allStepsCompleted(state) : false
  const checklistDone = isAllPassed()
  const linksDone = state ? allLinksProvided(state) : false
  const shipped = stepsDone && checklistDone && linksDone

  function handleStepToggle(id, checked) {
    setStepCompleted(id, !!checked)
    setState(getProofState())
  }

  function handleLinkChange(field, value) {
    setLinks({ [field]: value })
    setState(getProofState())
    const { valid, error } = validateUrl(value)
    setErrors((e) => ({ ...e, [field]: valid ? '' : (error || '') }))
  }

  function handleLinkBlur(field) {
    const val = state?.[field] || ''
    const { valid, error } = validateUrl(val)
    setErrors((e) => ({ ...e, [field]: valid || !val ? '' : (error || '') }))
  }

  async function handleCopySubmission() {
    const text = getFinalSubmissionText(state)
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (e) {
      console.warn('Copy failed:', e)
    }
  }

  if (!mounted || !state) return null

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-slate-900">Proof</h1>
          <Link
            to="/"
            className="text-sm text-slate-600 hover:text-primary transition-colors"
          >
            ← Back
          </Link>
        </div>

        {/* Status Badge */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Package className="w-5 h-5 text-primary" />
                Project Status
              </CardTitle>
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium ${
                  shipped
                    ? 'bg-emerald-500/15 text-emerald-700 border border-emerald-500/30'
                    : 'bg-slate-200 text-slate-700 border border-slate-300'
                }`}
              >
                {shipped ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    Shipped
                  </>
                ) : (
                  'In Progress'
                )}
              </span>
            </div>
            <CardDescription>
              {shipped
                ? 'All requirements met: 8 steps, 15 checklist tests, 3 proof links.'
                : 'Complete all steps, pass the test checklist (15 items), and provide proof links.'}
            </CardDescription>
          </CardHeader>
        </Card>

        {/* Completion Message when Shipped */}
        {shipped && (
          <Card className="border-emerald-200 bg-emerald-50/30">
            <CardContent className="pt-6">
              <p className="text-slate-800 text-center leading-relaxed">
                You built a real product.
                <br />
                Not a tutorial. Not a clone.
                <br />
                A structured tool that solves a real problem.
                <br />
                <span className="font-semibold">This is your proof of work.</span>
              </p>
            </CardContent>
          </Card>
        )}

        {/* Step Completion Overview */}
        <Card>
          <CardHeader>
            <CardTitle>Step Completion Overview</CardTitle>
            <CardDescription>
              Mark each step as completed when done. {stepsDone ? '✓ All 8 complete' : `${Object.values(state.stepsCompleted || {}).filter(Boolean).length}/8 complete`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {STEP_ITEMS.map((item) => {
                const checked = !!state.stepsCompleted?.[item.id]
                return (
                  <li
                    key={item.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => handleStepToggle(item.id, !checked)}
                    onKeyDown={(e) => e.key === 'Enter' && handleStepToggle(item.id, !checked)}
                    className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 hover:bg-slate-50/50 cursor-pointer"
                  >
                    {checked ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-300 flex-shrink-0" />
                    )}
                    <span className={checked ? 'text-slate-600 line-through' : 'text-slate-900'}>
                      {item.label}
                    </span>
                    <span className="ml-auto text-xs text-slate-500">
                      {checked ? 'Completed' : 'Pending'}
                    </span>
                  </li>
                )
              })}
            </ul>
          </CardContent>
        </Card>

        {/* Artifact Inputs */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <LinkIcon className="w-5 h-5 text-primary" />
              Artifact Inputs
            </CardTitle>
            <CardDescription>
              Required for Ship status. URLs must be valid (http/https).
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label htmlFor="lovable" className="block text-sm font-medium text-slate-700 mb-1">
                Lovable Project Link <span className="text-red-500">*</span>
              </label>
              <input
                id="lovable"
                type="url"
                value={state.lovableLink}
                onChange={(e) => handleLinkChange('lovableLink', e.target.value)}
                onBlur={() => handleLinkBlur('lovableLink')}
                placeholder="https://..."
                className={`w-full px-4 py-2.5 rounded-lg border bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/50 ${
                  errors.lovableLink ? 'border-red-300' : 'border-slate-300'
                }`}
              />
              {errors.lovableLink && (
                <p className="text-sm text-red-600 mt-1">{errors.lovableLink}</p>
              )}
            </div>
            <div>
              <label htmlFor="github" className="block text-sm font-medium text-slate-700 mb-1">
                GitHub Repository Link <span className="text-red-500">*</span>
              </label>
              <input
                id="github"
                type="url"
                value={state.githubLink}
                onChange={(e) => handleLinkChange('githubLink', e.target.value)}
                onBlur={() => handleLinkBlur('githubLink')}
                placeholder="https://github.com/..."
                className={`w-full px-4 py-2.5 rounded-lg border bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/50 ${
                  errors.githubLink ? 'border-red-300' : 'border-slate-300'
                }`}
              />
              {errors.githubLink && (
                <p className="text-sm text-red-600 mt-1">{errors.githubLink}</p>
              )}
            </div>
            <div>
              <label htmlFor="deployed" className="block text-sm font-medium text-slate-700 mb-1">
                Deployed URL <span className="text-red-500">*</span>
              </label>
              <input
                id="deployed"
                type="url"
                value={state.deployedLink}
                onChange={(e) => handleLinkChange('deployedLink', e.target.value)}
                onBlur={() => handleLinkBlur('deployedLink')}
                placeholder="https://..."
                className={`w-full px-4 py-2.5 rounded-lg border bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/50 ${
                  errors.deployedLink ? 'border-red-300' : 'border-slate-300'
                }`}
              />
              {errors.deployedLink && (
                <p className="text-sm text-red-600 mt-1">{errors.deployedLink}</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Copy Final Submission */}
        <Card>
          <CardHeader>
            <CardTitle>Final Submission Export</CardTitle>
            <CardDescription>
              Copy formatted submission text for grading or submission.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <button
              type="button"
              onClick={handleCopySubmission}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium text-white bg-primary hover:bg-primary-hover transition-colors"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  Copy Final Submission
                </>
              )}
            </button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
