import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../components/ui/card'
import { runAnalysis } from '../lib/analysisEngine'
import { saveAnalysis } from '../lib/storage'
import { normalizeToSchema } from '../lib/schema'
import { FileText, Loader2 } from 'lucide-react'

export default function Analyze() {
  const navigate = useNavigate()
  const [company, setCompany] = useState('')
  const [role, setRole] = useState('')
  const [jdText, setJdText] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const jdShort = jdText.trim().length > 0 && jdText.trim().length < 200

  function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (!jdText.trim()) {
      setError('Please paste a job description.')
      return
    }
    setLoading(true)
    try {
      const result = runAnalysis(company.trim(), role.trim(), jdText.trim())
      const entry = normalizeToSchema(
        result,
        company.trim() || '',
        role.trim() || '',
        jdText.trim()
      )
      const id = saveAnalysis(entry)
      navigate(`/dashboard/results${id ? `?id=${id}` : ''}`)
    } catch (err) {
      setError('Analysis failed. Please try again.')
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-900">Analyze Job Description</h2>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-primary" />
            Paste Job Description
          </CardTitle>
          <CardDescription>
            Enter the job details and paste the JD. We&apos;ll extract skills and generate a preparation plan.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="company" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Company (optional)
                </label>
                <input
                  id="company"
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="e.g. Google, Microsoft"
                  className="w-full px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary"
                />
              </div>
              <div>
                <label htmlFor="role" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Role (optional)
                </label>
                <input
                  id="role"
                  type="text"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="e.g. Software Engineer, SDE"
                  className="w-full px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary"
                />
              </div>
            </div>
            <div>
              <label htmlFor="jd" className="block text-sm font-medium text-slate-700 mb-1.5">
                Job Description <span className="text-red-500">*</span>
              </label>
              <textarea
                id="jd"
                rows={12}
                value={jdText}
                onChange={(e) => setJdText(e.target.value)}
                placeholder="Paste the full job description here..."
                required
                className="w-full px-4 py-3 rounded-lg border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary resize-y min-h-[200px]"
              />
              {jdShort && (
                <p className="mt-2 text-sm text-amber-600">
                  This JD is too short to analyze deeply. Paste full JD for better output.
                </p>
              )}
              <p className="text-xs text-slate-500 mt-1">
                Longer JDs (&gt;800 chars) improve readiness score accuracy.
              </p>
            </div>
            {error && (
              <p className="text-sm text-red-600">{error}</p>
            )}
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium text-white bg-primary hover:bg-primary-hover disabled:opacity-70 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Analyzing...
                </>
              ) : (
                'Analyze'
              )}
            </button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
