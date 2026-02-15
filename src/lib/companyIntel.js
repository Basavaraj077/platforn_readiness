/**
 * Company intel heuristics. No external APIs or scraping.
 */

const ENTERPRISE_COMPANIES = [
  'amazon', 'google', 'microsoft', 'meta', 'apple', 'netflix',
  'infosys', 'tcs', 'wipro', 'hcl', 'tech mahindra', 'cognizant',
  'accenture', 'capgemini', 'ibm', 'oracle', 'sap', 'salesforce',
  'adobe', 'vmware', 'cisco', 'intel', 'dell', 'hp', 'nvidia',
  'jp morgan', 'goldman sachs', 'morgan stanley', 'barclays',
  'mckinsey', 'bcg', 'bain', 'deloitte', 'ey', 'pwc', 'kpmg',
]

const MID_SIZE_INDICATORS = ['zoho', 'freshworks', 'postman', 'hasura', 'razorpay']

function normalize(name) {
  return String(name || '').toLowerCase().trim()
}

function matchesList(name, list) {
  const n = normalize(name)
  return list.some((c) => n.includes(c) || c.includes(n))
}

export function getCompanySize(company) {
  if (!company || String(company).trim() === '' || normalize(company) === 'unknown') {
    return null
  }
  const n = normalize(company)
  if (matchesList(n, ENTERPRISE_COMPANIES)) return 'enterprise'
  if (matchesList(n, MID_SIZE_INDICATORS)) return 'mid-size'
  return 'startup'
}

export function getSizeLabel(size) {
  if (!size) return null
  switch (size) {
    case 'enterprise': return 'Enterprise (2000+)'
    case 'mid-size': return 'Mid-size (200–2000)'
    case 'startup': return 'Startup (<200)'
    default: return null
  }
}

export function getIndustry(company, jdText) {
  const text = `${normalize(company || '')} ${normalize(jdText || '')}`
  if (/\bfinance\b|\bbanking\b|\binvestment\b|\bjp morgan\b|\bgoldman\b/.test(text)) return 'Financial Services'
  if (/\bhealthcare\b|\bpharma\b|\bmedical\b/.test(text)) return 'Healthcare'
  if (/\be-commerce\b|\becommerce\b|\bretail\b|\bshopify\b/.test(text)) return 'E-commerce & Retail'
  if (/\bconsulting\b|\bmckinsey\b|\bbcg\b|\bbain\b/.test(text)) return 'Management Consulting'
  if (/\bmanufacturing\b|\bautomotive\b|\bindustrial\b/.test(text)) return 'Manufacturing'
  if (/\bedtech\b|\beducation\b|\blearning\b/.test(text)) return 'EdTech'
  return 'Technology Services'
}

export function getTypicalHiringFocus(size) {
  if (!size) return null
  switch (size) {
    case 'enterprise':
      return 'Structured DSA rounds, core CS fundamentals, system design basics, and behavioral fit. Expect multiple technical rounds with emphasis on algorithms, DBMS, and OS.'
    case 'mid-size':
      return 'Balanced focus on practical problem-solving and stack depth. DSA + hands-on coding, along with project discussions and cultural alignment.'
    case 'startup':
      return 'Practical problem-solving and stack depth. Expect coding challenges, system discussions, and culture-fit over formal DSA-heavy rounds.'
    default:
      return 'General technical and behavioral assessment.'
  }
}

export function buildCompanyIntel(company, jdText) {
  const size = getCompanySize(company)
  if (!size && (!company || normalize(company) === 'unknown')) return null
  return {
    company: String(company || '').trim() || 'Unknown',
    industry: getIndustry(company, jdText),
    size: size || 'startup',
    sizeLabel: getSizeLabel(size || 'startup'),
    typicalHiringFocus: getTypicalHiringFocus(size || 'startup'),
  }
}
