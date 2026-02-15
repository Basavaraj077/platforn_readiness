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
  getChecklistState,
  setChecked,
  resetChecklist,
  getCheckedCount,
  TEST_ITEMS,
  isAllPassed,
} from '../lib/testChecklistStorage'
import { CheckCircle2, Circle, RotateCcw, ArrowRight, AlertTriangle, Wrench } from 'lucide-react'

export default function TestChecklist() {
  const [state, setState] = useState({})
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setState(getChecklistState())
    setMounted(true)
  }, [])

  const totalCount = TEST_ITEMS.length
  const count = Object.values(state).filter(Boolean).length
  const allPassed = count === totalCount

  function handleToggle(id, checked) {
    setChecked(id, checked)
    setState(getChecklistState())
  }

  function handleReset() {
    resetChecklist()
    setState({})
  }

  if (!mounted) return null

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-slate-900">Test Checklist</h1>
          <Link
            to="/"
            className="text-sm text-slate-600 hover:text-primary transition-colors"
          >
            ← Back
          </Link>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <span>Tests Passed: {count} / {totalCount}</span>
              {allPassed && <CheckCircle2 className="w-6 h-6 text-emerald-500" />}
            </CardTitle>
            <CardDescription>
              {allPassed
                ? 'All tests passed. Proceed to Ship when ready.'
                : 'Complete each test manually and check when verified.'}
            </CardDescription>
            {!allPassed && (
              <p className="flex items-center gap-2 text-amber-600 text-sm mt-2">
                <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                Fix issues before shipping.
              </p>
            )}
          </CardHeader>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Manual Test Checklist</CardTitle>
            <CardDescription>
              Run through each scenario and check when the test passes.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-4">
              {TEST_ITEMS.map((item) => {
                const checked = !!state[item.id]
                return (
                  <li
                    key={item.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => handleToggle(item.id, !checked)}
                    onKeyDown={(e) => e.key === 'Enter' && handleToggle(item.id, !checked)}
                    className="flex items-start gap-3 p-3 rounded-lg border border-slate-200 hover:bg-slate-50/50 transition-colors cursor-pointer"
                  >
                    <span
                      className="flex-shrink-0 mt-0.5 text-primary"
                      aria-hidden
                    >
                      {checked ? (
                        <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                      ) : (
                        <Circle className="w-6 h-6 text-slate-300" />
                      )}
                    </span>
                    <div className="flex-1 min-w-0">
                      <span
                        className={`block font-medium ${checked ? 'text-slate-700 line-through' : 'text-slate-900'}`}
                      >
                        {item.label}
                      </span>
                      {item.hint && (
                        <p className="text-sm text-slate-500 mt-1">How to test: {item.hint}</p>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>

            <p className="flex items-center gap-2 mt-4 text-sm text-slate-500">
              <Wrench className="w-4 h-4 flex-shrink-0" />
              Try to break it (complete verification first).
            </p>

            <div className="flex items-center justify-between mt-6 pt-6 border-t border-slate-200">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-200 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                Reset checklist
              </button>
              <Link
                to="/prp/08-ship"
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  allPassed
                    ? 'text-white bg-primary hover:bg-primary-hover'
                    : 'text-slate-400 bg-slate-200 cursor-not-allowed pointer-events-none'
                }`}
              >
                Proceed to Ship
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
