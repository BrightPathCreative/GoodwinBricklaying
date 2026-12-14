import { NextResponse, type NextRequest } from "next/server";
import { screenEnquiry } from "@/lib/enquiry";

/**
 * Receives the website enquiry form, screens out spam, and forwards clean
 * enquiries to GoHighLevel through its inbound webhook.
 *
 * Environment variables (Vercel > Project > Settings > Environment Variables):
 *   GHL_WEBHOOK_URL       Required. The Inbound Webhook URL from the GHL workflow.
 *   TURNSTILE_SECRET_KEY  Optional. Turns on the Cloudflare Turnstile check.
 *
 * Spam always gets the same "success" reply a real enquiry gets, so bots
 * can't tell they were caught. Each rejection is logged with its reason only
 * (no personal details) so filters can be checked in Vercel's logs.
 */

export const runtime = "nodejs";

const RATE_LIMIT = 5; // submissions per address...
const RATE_WINDOW_MS = 10 * 60 * 1000; // ...per 10 minutes
const recent = new Map<string, number[]>();

/** Best effort: each server instance keeps its own short memory. */
function rateLimited(ip: string, now: number): boolean {
  const hits = (recent.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  hits.push(now);
  recent.set(ip, hits);
  if (recent.size > 5000) recent.clear();
  return hits.length > RATE_LIMIT;
}

async function passesTurnstile(token: string, ip: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true; // not switched on
  if (!token) return false;
  try {
    const res = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        body: new URLSearchParams({ secret, response: token, remoteip: ip }),
      },
    );
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch {
    // Cloudflare unreachable: let the other filters decide rather than lose a lead.
    return true;
  }
}

const ok = () => NextResponse.json({ ok: true });

export async function POST(req: NextRequest) {
  const now = Date.now();
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const country = req.headers.get("x-vercel-ip-country");

  let input: Record<string, unknown>;
  try {
    input = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: "Something went wrong. Please try again." }, { status: 400 });
  }

  if (rateLimited(ip, now)) {
    console.warn("[enquiry] spam", { reason: "rate-limit", country });
    return ok();
  }

  const token = typeof input["cf-turnstile-response"] === "string" ? input["cf-turnstile-response"] : "";
  if (!(await passesTurnstile(token, ip))) {
    console.warn("[enquiry] spam", { reason: "turnstile", country });
    return ok();
  }

  const result = screenEnquiry(input, { country, now });

  if (result.outcome === "spam") {
    console.warn("[enquiry] spam", { reason: result.reason, country });
    return ok();
  }

  if (result.outcome === "invalid") {
    return NextResponse.json(
      { ok: false, field: result.field, error: result.message },
      { status: 422 },
    );
  }

  const webhook = process.env.GHL_WEBHOOK_URL;
  if (!webhook) {
    console.error("[enquiry] GHL_WEBHOOK_URL is not set; enquiry not delivered");
    return NextResponse.json(
      { ok: false, error: "We couldn't send your enquiry. Please call us instead." },
      { status: 500 },
    );
  }

  try {
    const res = await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(result.enquiry),
    });
    if (!res.ok) throw new Error(`GHL responded ${res.status}`);
  } catch (err) {
    console.error("[enquiry] delivery to GHL failed", err);
    return NextResponse.json(
      { ok: false, error: "We couldn't send your enquiry. Please try again or call us." },
      { status: 502 },
    );
  }

  console.info("[enquiry] delivered", { country, project: result.enquiry.project_type });
  return ok();
}
