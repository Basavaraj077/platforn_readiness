/**
 * localStorage persistence for PRP test checklist.
 */

const STORAGE_KEY = 'prp_test_checklist'

const TEST_IDS = [
  'jd-required',
  'short-jd-warning',
  'skills-extraction',
  'round-mapping',
  'score-deterministic',
  'skill-toggles-live',
  'persist-refresh',
  'history-saves-loads',
  'export-buttons',
  'no-console-errors',
  'proof-section-render',
  'link-inputs-validate',
  'proof-links-persist',
  'copy-final-submission',
  'shipped-status-conditions',
]

export const TEST_ITEMS = [
  { id: 'jd-required', label: 'JD required validation works', hint: 'Submit Analyze form with empty JD. Submit should be blocked or show error.' },
  { id: 'short-jd-warning', label: 'Short JD warning shows for <200 chars', hint: 'Paste fewer than 200 characters in JD field. Warning message should appear below.' },
  { id: 'skills-extraction', label: 'Skills extraction groups correctly', hint: 'Analyze a JD with DSA, React, SQL. Skills should appear in correct categories.' },
  { id: 'round-mapping', label: 'Round mapping changes based on company + skills', hint: 'Analyze with company "Amazon" + DSA vs "Acme" + React. Round flow should differ.' },
  { id: 'score-deterministic', label: 'Score calculation is deterministic', hint: 'Same JD input yields same base score on re-analyze.' },
  { id: 'skill-toggles-live', label: 'Skill toggles update score live', hint: 'On Results, toggle "I know this" / "Need practice". Score should update immediately.' },
  { id: 'persist-refresh', label: 'Changes persist after refresh', hint: 'Toggle skills, refresh page, reopen same entry. Toggles and score should be retained.' },
  { id: 'history-saves-loads', label: 'History saves and loads correctly', hint: 'Analyze a JD, go to History. Entry should appear. Click to open Results.' },
  { id: 'export-buttons', label: 'Export buttons copy the correct content', hint: 'Use Copy 7-day plan, Copy checklist, Copy questions. Paste in notepad to verify.' },
  { id: 'no-console-errors', label: 'No console errors on core pages', hint: 'Open DevTools Console. Visit /, /dashboard/analyze, /dashboard/results, /dashboard/history. Check for red errors.' },
  { id: 'proof-section-render', label: 'Does the proof/submission section render with fields for Lovable, GitHub, and Deployed URLs?', hint: 'Go to /prp/proof. Verify all three artifact input fields are visible.' },
  { id: 'link-inputs-validate', label: 'Do the link inputs validate for proper URL format?', hint: 'Enter invalid text (e.g. "abc") in a proof link field. Error message should appear on blur.' },
  { id: 'proof-links-persist', label: 'Do submitted proof links persist in localStorage after refresh?', hint: 'Enter valid URLs on /prp/proof, refresh. Links should still be present.' },
  { id: 'copy-final-submission', label: "Does 'Copy Final Submission' produce correctly formatted text with all links and capabilities?", hint: 'Click Copy Final Submission, paste in notepad. Verify format and content.' },
  { id: 'shipped-status-conditions', label: "Does project status change to 'Shipped' only when ALL conditions are met (8 steps + 15 checks + 3 links)?", hint: 'Complete 8 steps, all 15 checklist items, and 3 proof links. Status must show Shipped only then.' },
]

export function getChecklistState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    return typeof parsed === 'object' ? parsed : {}
  } catch (e) {
    return {}
  }
}

export function setChecklistState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    return true
  } catch (e) {
    return false
  }
}

export function getCheckedCount() {
  const state = getChecklistState()
  return TEST_IDS.filter((id) => !!state[id]).length
}

export function isAllPassed() {
  return getCheckedCount() === TEST_IDS.length
}

export function setChecked(id, checked) {
  const state = getChecklistState()
  state[id] = !!checked
  setChecklistState(state)
}

export function resetChecklist() {
  setChecklistState({})
}
