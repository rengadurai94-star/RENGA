export type Enquiry = { name: string; email: string; company: string; services: string[]; project: string }

const ENDPOINT = import.meta.env.VITE_FORM_ENDPOINT as string | undefined
const DRAFT = 'breal-enquiry-draft'

export const emptyEnquiry: Enquiry = { name: '', email: '', company: '', services: [], project: '' }

/**
 * Returns 'sent' once an endpoint accepts it, or 'prototype' when none is configured.
 * Sent as an ordinary form post: browsers check JSON posts with the receiver first, and webhooks often refuse that check.
 * `trap` is a field people never see. It is passed on, not dropped here, so a real enquiry can never vanish silently.
 */
export async function sendEnquiry(enquiry: Enquiry, trap = ''): Promise<'sent' | 'prototype'> {
  if (!ENDPOINT) return 'prototype'
  const name = enquiry.name.trim()
  const body = new URLSearchParams({
    name,
    email: enquiry.email.trim(),
    company: enquiry.company.trim(),
    services: enquiry.services.join(', '),
    project: enquiry.project.trim(),
    _subject: `New enquiry from ${name}`,
    _gotcha: trap,
  })
  const response = await fetch(ENDPOINT, { method: 'POST', headers: { Accept: 'application/json' }, body, signal: AbortSignal.timeout(15_000) })
  if (!response.ok) throw new Error(`Enquiry failed: ${response.status}`)
  return 'sent'
}

/** Keeps an unsent draft for this tab, so a reload never costs anyone their brief. */
export function loadDraft(): Enquiry {
  try {
    return { ...emptyEnquiry, ...JSON.parse(sessionStorage.getItem(DRAFT) ?? '{}') }
  } catch {
    return emptyEnquiry
  }
}
export function saveDraft(enquiry: Enquiry | null) {
  try {
    if (enquiry) sessionStorage.setItem(DRAFT, JSON.stringify(enquiry))
    else sessionStorage.removeItem(DRAFT)
  } catch {
    /* storage can be blocked: the form still works */
  }
}
