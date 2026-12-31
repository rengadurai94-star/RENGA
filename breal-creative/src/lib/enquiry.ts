export type Enquiry = { name: string; email: string; company: string; services: string[]; project: string }

const ENDPOINT = import.meta.env.VITE_FORM_ENDPOINT as string | undefined
const DRAFT = 'breal-enquiry-draft'

export const emptyEnquiry: Enquiry = { name: '', email: '', company: '', services: [], project: '' }

/** Returns 'sent' once an endpoint accepts it, or 'prototype' when none is configured. */
export async function sendEnquiry(enquiry: Enquiry): Promise<'sent' | 'prototype'> {
  if (!ENDPOINT) return 'prototype'
  const response = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(enquiry) })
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
