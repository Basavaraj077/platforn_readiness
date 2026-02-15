import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../components/ui/card'
import { isAllPassed } from '../lib/testChecklistStorage'
import { Lock, CheckCircle2, Rocket } from 'lucide-react'

export default function Ship() {
  const [unlocked, setUnlocked] = useState(false)

  useEffect(() => {
    setUnlocked(isAllPassed())
  }, [])

  if (!unlocked) {
    return (
      <div className="min-h-screen bg-slate-50 py-8 px-4">
        <div className="max-w-lg mx-auto">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold text-slate-900">Ship</h1>
            <Link
              to="/"
              className="text-sm text-slate-600 hover:text-primary transition-colors"
            >
              ← Back
            </Link>
          </div>

          <Card className="border-amber-200 bg-amber-50/30">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center">
                  <Lock className="w-6 h-6 text-amber-600" />
                </div>
                <div>
                  <CardTitle>Locked</CardTitle>
                  <CardDescription>
                    Complete all 10 tests on the Test Checklist before shipping.
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-slate-600 mb-4">
                Go to the Test Checklist, run through each test scenario, and check each item when it passes.
              </p>
              <Link
                to="/prp/07-test"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white bg-primary hover:bg-primary-hover transition-colors"
              >
                Open Test Checklist
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="max-w-lg mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-slate-900">Ship</h1>
          <Link
            to="/"
            className="text-sm text-slate-600 hover:text-primary transition-colors"
          >
            ← Back
          </Link>
        </div>

        <Card className="border-emerald-200 bg-emerald-50/30">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center">
                <Rocket className="w-6 h-6 text-emerald-600" />
              </div>
              <div>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                  Ready to Ship
                </CardTitle>
                <CardDescription>
                  All tests passed. Placement Readiness Platform is ready for deployment.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-slate-600">
              The application has passed all manual checks. Proceed with your deployment workflow.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
