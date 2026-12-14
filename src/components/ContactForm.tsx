"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Script from "next/script";
import { useRouter } from "next/navigation";
import { captureAttribution, captureLandingPage } from "@/lib/attribution";
import { HONEYPOT_FIELD, PROJECT_TYPES } from "@/lib/enquiry";
import { site } from "@/lib/site";
import styles from "./ContactForm.module.css";

const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

/**
 * The website enquiry form. Posts to /api/enquiry, which filters spam and
 * forwards real enquiries to GoHighLevel. On success the visitor goes to
 * /thank-you, where the GA4 lead event and Google Ads conversion fire.
 */
export function ContactForm() {
  const router = useRouter();
  const startedAt = useRef(0);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<{ field?: string; message: string } | null>(null);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    setSending(true);
    setError(null);

    const values = Object.fromEntries(new FormData(event.currentTarget));
    const payload = {
      ...values,
      ...captureAttribution(),
      landing_page_url: captureLandingPage(),
      page_url: window.location.href.slice(0, 500),
      started_at: startedAt.current,
    };

    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        field?: string;
        error?: string;
      };
      if (res.ok && data.ok) {
        router.push("/thank-you");
        return;
      }
      setError({
        field: data.field,
        message: data.error ?? "Something went wrong. Please try again.",
      });
    } catch {
      setError({ message: "We couldn't send your enquiry. Please check your connection and try again." });
    }
    setSending(false);
  }

  const invalid = (field: string) => (error?.field === field ? true : undefined);

  return (
    <div className={styles.embed}>
      <form className={styles.form} onSubmit={onSubmit} noValidate={false}>
        <div className={styles.row}>
          <label className={styles.field}>
            <span className={styles.label}>First name *</span>
            <input
              name="first_name"
              type="text"
              autoComplete="given-name"
              required
              maxLength={60}
              aria-invalid={invalid("first_name")}
              className={styles.input}
            />
          </label>
          <label className={styles.field}>
            <span className={styles.label}>Last name *</span>
            <input
              name="last_name"
              type="text"
              autoComplete="family-name"
              required
              maxLength={60}
              aria-invalid={invalid("last_name")}
              className={styles.input}
            />
          </label>
        </div>

        <div className={styles.row}>
          <label className={styles.field}>
            <span className={styles.label}>Phone *</span>
            <input
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              required
              maxLength={20}
              aria-invalid={invalid("phone")}
              className={styles.input}
            />
          </label>
          <label className={styles.field}>
            <span className={styles.label}>Email *</span>
            <input
              name="email"
              type="email"
              autoComplete="email"
              required
              maxLength={120}
              aria-invalid={invalid("email")}
              className={styles.input}
            />
          </label>
        </div>

        <div className={styles.row}>
          <label className={styles.field}>
            <span className={styles.label}>Suburb *</span>
            <input
              name="suburb"
              type="text"
              autoComplete="address-level2"
              required
              maxLength={80}
              aria-invalid={invalid("suburb")}
              className={styles.input}
            />
          </label>
          <label className={styles.field}>
            <span className={styles.label}>Project type *</span>
            <select
              name="project_type"
              required
              defaultValue=""
              aria-invalid={invalid("project_type")}
              className={styles.input}
            >
              <option value="" disabled>
                Choose one
              </option>
              {PROJECT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className={styles.field}>
          <span className={styles.label}>Tell us about your project *</span>
          <textarea
            name="message"
            required
            minLength={10}
            maxLength={3000}
            rows={5}
            aria-invalid={invalid("message")}
            className={`${styles.input} ${styles.textarea}`}
          />
        </label>

        {/* Decoy field for bots. Hidden from people and screen readers. */}
        <div className={styles.trap} aria-hidden="true">
          <label>
            Company website
            <input name={HONEYPOT_FIELD} type="text" tabIndex={-1} autoComplete="off" />
          </label>
        </div>

        {TURNSTILE_SITE_KEY ? (
          <>
            <div
              className="cf-turnstile"
              data-sitekey={TURNSTILE_SITE_KEY}
              data-appearance="interaction-only"
            />
            <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" strategy="afterInteractive" />
          </>
        ) : null}

        {error ? (
          <p className={styles.error} role="alert">
            {error.message}{" "}
            {!error.field ? (
              <>
                Or call <a href={site.phoneHref}>{site.phoneDisplay}</a>.
              </>
            ) : null}
          </p>
        ) : null}

        <button type="submit" className={`btn btn--dark ${styles.submit}`} disabled={sending}>
          {sending ? "Sending..." : "Send Enquiry"}
        </button>
      </form>
    </div>
  );
}
