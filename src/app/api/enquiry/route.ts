import { validateEnquiry } from "@/lib/enquiry";

/**
 * POST /api/enquiry — receives the "Start your project" form.
 *
 * Delivery: if ENQUIRY_WEBHOOK_URL is set (e.g. a Zapier / Make / Slack / CRM
 * webhook), the validated enquiry is forwarded there as JSON. Without it, the
 * enquiry is written to the server log so nothing is silently lost in development.
 */
export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const { data, errors } = validateEnquiry(body);

  // Spam bots fill the hidden field: accept quietly, deliver nothing.
  if (data.company) return Response.json({ ok: true });

  if (Object.keys(errors).length) {
    return Response.json({ ok: false, errors }, { status: 422 });
  }

  const enquiry = {
    ...data,
    company: undefined,
    receivedAt: new Date().toISOString(),
    source: "urban-mark-website",
  };

  const webhook = process.env.ENQUIRY_WEBHOOK_URL;
  if (webhook) {
    try {
      const res = await fetch(webhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(enquiry),
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) throw new Error(`Webhook responded ${res.status}`);
    } catch (err) {
      console.error("[enquiry] delivery failed", err);
      return Response.json(
        { ok: false, error: "We couldn't send your enquiry just now. Please email us directly." },
        { status: 502 },
      );
    }
  } else {
    console.info("[enquiry] received (set ENQUIRY_WEBHOOK_URL to forward):", JSON.stringify(enquiry));
  }

  return Response.json({ ok: true });
}
