/**
 * localStorage persistence for PRP proof / final submission.
 */

import { isAllPassed } from './testChecklistStorage'

const STORAGE_KEY = 'prp_final_submission'

const STEP_IDS = ['step1', 'step2', 'step3', 'step4', 'step5', 'step6', 'step7', 'step8']

export const STEP_ITEMS = [
  { id: 'step1', label: 'Landing page with hero and features' },
  { id: 'step2', label: 'Dashboard shell with sidebar' },
  { id: 'step3', label: 'JD Analysis flow' },
  { id: 'step4', label: 'Results with skill extraction' },
  { id: 'step5', label: 'Interactive skills and export' },
  { id: 'step6', label: 'Company Intel and Round Mapping' },
  { id: 'step7', label: 'Schema and validation' },
  { id: 'step8', label: 'Test Checklist and Ship' },
]

const DEFAULT_STATE = {
  lovableLink: '',
  githubLink: '',
  deployedLink: '',
  stepsCompleted: {},
}

export function getProofState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { ...DEFAULT_STATE }
    const parsed = JSON.parse(raw)
    return {
      lovableLink: String(parsed.lovableLink ?? '').trim(),
      githubLink: String(parsed.githubLink ?? '').trim(),
      deployedLink: String(parsed.deployedLink ?? '').trim(),
      stepsCompleted: typeof parsed.stepsCompleted === 'object' ? parsed.stepsCompleted : {},
    }
  } catch (e) {
    return { ...DEFAULT_STATE }
  }
}

export function setProofState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    return true
  } catch (e) {
    return false
  }
}

export function setStepCompleted(id, completed) {
  const state = getProofState()
  state.stepsCompleted = state.stepsCompleted || {}
  state.stepsCompleted[id] = !!completed
  setProofState(state)
}

export function setLinks(links) {
  const state = getProofState()
  if (links.lovableLink !== undefined) state.lovableLink = String(links.lovableLink ?? '').trim()
  if (links.githubLink !== undefined) state.githubLink = String(links.githubLink ?? '').trim()
  if (links.deployedLink !== undefined) state.deployedLink = String(links.deployedLink ?? '').trim()
  setProofState(state)
}

function isValidUrl(value) {
  if (!value || typeof value !== 'string') return false
  const trimmed = value.trim()
  if (!trimmed) return false
  if (!/^https?:\/\//i.test(trimmed)) return false
  try {
    const u = new URL(trimmed)
    return u.protocol === 'http:' || u.protocol === 'https:'
  } catch {
    return false
  }
}

export function validateUrl(value) {
  if (!value || typeof value !== 'string') return { valid: false, error: 'URL is required' }
  const trimmed = value.trim()
  if (!trimmed) return { valid: false, error: 'URL is required' }
  if (!/^https?:\/\//i.test(trimmed)) {
    return { valid: false, error: 'URL must start with http:// or https://' }
  }
  try {
    const u = new URL(trimmed)
    if (u.protocol !== 'http:' && u.protocol !== 'https:') {
      return { valid: false, error: 'URL must start with http:// or https://' }
    }
    return { valid: true }
  } catch {
    return { valid: false, error: 'Please enter a valid URL' }
  }
}

export function allStepsCompleted(state) {
  const steps = state?.stepsCompleted || {}
  return STEP_IDS.every((id) => !!steps[id])
}

export function allLinksProvided(state) {
  return (
    isValidUrl(state?.lovableLink) &&
    isValidUrl(state?.githubLink) &&
    isValidUrl(state?.deployedLink)
  )
}

export function isShipped() {
  const proof = getProofState()
  return (
    allStepsCompleted(proof) &&
    isAllPassed() &&
    allLinksProvided(proof)
  )
}

export function getFinalSubmissionText(state) {
  const lovable = state?.lovableLink?.trim() || '(not provided)'
  const github = state?.githubLink?.trim() || '(not provided)'
  const deployed = state?.deployedLink?.trim() || '(not provided)'
  return `------------------------------------------
Placement Readiness Platform — Final Submission

Lovable Project: ${lovable}
GitHub Repository: ${github}
Live Deployment: ${deployed}

Core Capabilities:
- JD skill extraction (deterministic)
- Round mapping engine
- 7-day prep plan
- Interactive readiness scoring
- History persistence
------------------------------------------`
}
