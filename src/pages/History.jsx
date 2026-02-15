import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../components/ui/card'
import { getAll } from '../lib/storage'
import { History as HistoryIcon, ChevronRight } from 'lucide-react'

export default function History() {
  const navigate = useNavigate()
  const [entries, setEntries] = useState([])
  const [corruptedCount, setCorruptedCount] = useState(0)

  useEffect(() => {
    const { entries: list, corruptedCount: count } = getAll()
    setEntries(list)
    setCorruptedCount(count)
  }, [])

  function formatDate(iso) {
    try {
      const d = new Date(iso)
      return d.toLocaleDateString(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
      })
    } catch {
      return iso || '—'
    }
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-900">Analysis History</h2>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <HistoryIcon className="w-5 h-5 text-primary" />
            Past Analyses
          </CardTitle>
          <CardDescription>
            Click an entry to view its full analysis and preparation plan.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {corruptedCount > 0 && (
            <p className="text-amber-600 text-sm py-2 px-3 rounded-lg bg-amber-50 border border-amber-200 mb-4">
              {corruptedCount === 1
                ? "One saved entry couldn't be loaded. Create a new analysis."
                : "Some saved entries couldn't be loaded. Create a new analysis."}
            </p>
          )}
          {entries.length === 0 ? (
            <p className="text-slate-500 py-8 text-center">
              No analyses yet. Go to Analyze JD to get started.
            </p>
          ) : (
            <ul className="space-y-2">
              {entries.map((e) => (
                <li key={e.id}>
                  <button
                    type="button"
                    onClick={() => navigate(`/dashboard/results?id=${e.id}`)}
                    className="w-full flex items-center justify-between gap-4 px-4 py-3 rounded-lg border border-slate-200 bg-slate-50/50 hover:bg-slate-100 hover:border-primary/30 transition-colors text-left"
                  >
                    <div>
                      <p className="font-medium text-slate-900">
                        {e.company || 'Unknown'} — {e.role || 'Unknown'}
                      </p>
                      <p className="text-sm text-slate-500">{formatDate(e.createdAt)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary"
                      >
                        Score: {e.finalScore ?? e.readinessScore ?? '—'}
                      </span>
                      <ChevronRight className="w-5 h-5 text-slate-400" />
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
