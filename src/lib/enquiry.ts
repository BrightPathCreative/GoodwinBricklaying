/**
 * Website enquiry form: shared field definitions and the spam screen.
 *
 * The form posts to /api/enquiry (src/app/api/enquiry/route.ts), which runs
 * `screenEnquiry` and only forwards clean enquiries to the GoHighLevel inbound
 * webhook. Kept free of Next.js imports so it can be tested on its own.
 */

/** Must match the "Project Type" dropdown options in GHL exactly. */
export const PROJECT_TYPES = [
  "Heritage & Restoration",
  "Architectural Masonry",
  "Chimneys & Fireplaces",
  "Structural & Commercial",
  "Tuck Pointing",
  "Outdoor Kitchens & Pizza Ovens",
  "Other",
] as const;

export type ProjectType = (typeof PROJECT_TYPES)[number];

/** Hidden decoy field. Real people never see or fill it; bots usually do. */
export const HONEYPOT_FIELD = "company_website";

/** Anything sent faster than this after the form appeared is a bot. */
export const MIN_FILL_MS = 3000;

/** Raw values as they arrive from the browser. */
export type EnquiryInput = Record<string, unknown>;

/** What gets sent to the GHL webhook. Keys are snake_case for GHL. */
export type CleanEnquiry = {
  first_name: string;
  last_name: string;
  phone: string;
  email: string;
  suburb: string;
  project_type: ProjectType;
  message: string;
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_content: string;
  utm_term: string;
  gclid: string;
  landing_page_url: string;
  page_url: string;
  form_name: string;
  submitted_at: string;
};

export type ScreenResult =
  | { outcome: "accept"; enquiry: CleanEnquiry }
  /** Spam: pretend it worked so the bot learns nothing, forward nothing. */
  | { outcome: "spam"; reason: string }
  /** A real person made a mistake: show them the message so they can fix it. */
  | { outcome: "invalid"; field: string; message: string };

type Context = {
  /** Two-letter country from the hosting platform (Vercel), if known. */
  country?: string | null;
  now?: number;
};

const str = (value: unknown, max = 500): string =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

/**
 * Australian phone numbers only. Accepts mobiles and landlines written the
 * usual ways (0412 345 678, +61 412 345 678, (03) 9123 4567) and returns
 * E.164 (+61412345678), or null if it isn't a valid Australian number.
 */
export function normaliseAuPhone(raw: string): string | null {
  const digits = raw.replace(/[\s()\-.]/g, "");
  let national: string;
  if (/^\+61\d{9}$/.test(digits)) national = digits.slice(3);
  else if (/^61\d{9}$/.test(digits)) national = digits.slice(2);
  else if (/^0\d{9}$/.test(digits)) national = digits.slice(1);
  else return null;
  // 2, 3, 7, 8 = landline area codes; 4 = mobile.
  if (!/^[23478]\d{8}$/.test(national)) return null;
  return `+61${national}`;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Links of any kind. Customers describing brickwork don't need them. */
const LINK_RE =
  /(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|io|co|biz|info|xyz|online|site|shop|ru|in)\b|\[url|<a\s)/i;

/**
 * Phrases from the sales pitches and junk Dave keeps getting. Matched against
 * the name and message. Deliberately specific: a homeowner saying they found
 * Dave "on your website" must still get through.
 */
const SPAM_PHRASES: RegExp[] = [
  /\bseo\b/i,
  /search engine/i,
  /google (ranking|first page|page one|top)/i,
  /(first|1st|top) page (of|on) google/i,
  /rank(ing)? (your|higher|on google)/i,
  /web ?(site)? ?(design|designer|development|developer|redesign)/i,
  /(build|create|redesign|revamp|upgrade|improve|fix) (you|your|a new) (a )?(new )?web ?site/i,
  /\bnew website\b/i,
  /website (audit|traffic|visitors|leads|issues|errors)/i,
  /digital marketing/i,
  /(marketing|seo|web|design|development|digital) agency/i,
  /lead (generation|gen)\b/i,
  /more (leads|customers|clients|traffic|calls)/i,
  /social media (marketing|management|manager)/i,
  /back ?links?/i,
  /guest post/i,
  /\bppc\b/i,
  /google ads (management|expert|specialist|campaign)/i,
  /\b(app|software|mobile app) development\b/i,
  /virtual assistant/i,
  /outsourc/i,
  /white ?label/i,
  /\b(crypto|bitcoin|forex|casino|betting|viagra|cialis|loan offer|payday)\b/i,
  /business (loan|funding|financing)/i,
  /\bunsubscribe\b/i,
  /\bdear (sir|madam|business owner|owner)\b/i,
];

/** Scripts no Melbourne homeowner writes an enquiry in. */
const FOREIGN_SCRIPT_RE = /[Ѐ-ӿ؀-ۿ฀-๿぀-ヿ一-鿿가-힯]/;

/** Only letters, spaces and normal name punctuation. */
const NAME_RE = /^[\p{L}][\p{L}' .-]*$/u;

/**
 * Decides what happens to a submission. Order matters: the bot checks come
 * first and are silent, so a bot never gets a helpful error to learn from.
 */
export function screenEnquiry(
  input: EnquiryInput,
  { country, now = Date.now() }: Context = {},
): ScreenResult {
  // 1. Honeypot: the hidden field must be empty.
  if (str(input[HONEYPOT_FIELD])) return { outcome: "spam", reason: "honeypot" };

  // 2. Speed: people take more than a few seconds to fill in a form.
  const startedAt = Number(input.started_at);
  if (!Number.isFinite(startedAt) || startedAt <= 0) {
    return { outcome: "spam", reason: "no-timer" };
  }
  const elapsed = now - startedAt;
  if (elapsed < MIN_FILL_MS) return { outcome: "spam", reason: "too-fast" };
  // A timer from the future or more than a day old was tampered with.
  if (elapsed > 24 * 60 * 60 * 1000) return { outcome: "spam", reason: "stale-timer" };

  // 3. Australia only. Unknown country (e.g. local testing) is allowed.
  if (country && country.toUpperCase() !== "AU") {
    return { outcome: "spam", reason: `country-${country.toUpperCase()}` };
  }

  const firstName = str(input.first_name, 60);
  const lastName = str(input.last_name, 60);
  const phoneRaw = str(input.phone, 30);
  const email = str(input.email, 120).toLowerCase();
  const suburb = str(input.suburb, 80);
  const projectType = str(input.project_type, 60);
  const message = str(input.message, 3000);

  // 4. Content checks on what a bot or pitch typically sends. Silent too.
  const text = `${firstName} ${lastName} ${suburb} ${message}`;
  if (LINK_RE.test(text)) return { outcome: "spam", reason: "link" };
  if (FOREIGN_SCRIPT_RE.test(text)) return { outcome: "spam", reason: "script" };
  const phrase = SPAM_PHRASES.find((re) => re.test(text));
  if (phrase) return { outcome: "spam", reason: `phrase:${phrase.source}` };
  if (lastName && firstName.toLowerCase() === lastName.toLowerCase() && firstName.length > 3) {
    // Bots often paste the same random string into both name boxes.
    return { outcome: "spam", reason: "same-names" };
  }

  // 5. Validation a real person can fix, so these show a message.
  if (!firstName) {
    return { outcome: "invalid", field: "first_name", message: "Please enter your first name." };
  }
  if (!lastName) {
    return { outcome: "invalid", field: "last_name", message: "Please enter your last name." };
  }
  if (!NAME_RE.test(firstName) || !NAME_RE.test(lastName)) {
    return { outcome: "invalid", field: "first_name", message: "Please enter your name using letters only." };
  }
  const phone = normaliseAuPhone(phoneRaw);
  if (!phone) {
    // An overseas number is spam, not a typo.
    if (/^\+(?!61)\d/.test(phoneRaw.replace(/\s/g, ""))) {
      return { outcome: "spam", reason: "foreign-phone" };
    }
    return {
      outcome: "invalid",
      field: "phone",
      message: "Please enter an Australian phone number.",
    };
  }
  if (!email || !EMAIL_RE.test(email)) {
    return { outcome: "invalid", field: "email", message: "Please enter a valid email address." };
  }
  if (!suburb) {
    return { outcome: "invalid", field: "suburb", message: "Please enter your suburb." };
  }
  if (!(PROJECT_TYPES as readonly string[]).includes(projectType)) {
    return { outcome: "invalid", field: "project_type", message: "Please choose a project type." };
  }
  if (message.length < 10) {
    return {
      outcome: "invalid",
      field: "message",
      message: "Please tell David a little about your project.",
    };
  }

  return {
    outcome: "accept",
    enquiry: {
      first_name: firstName,
      last_name: lastName,
      phone,
      email,
      suburb,
      project_type: projectType as ProjectType,
      message,
      utm_source: str(input.utm_source, 200),
      utm_medium: str(input.utm_medium, 200),
      utm_campaign: str(input.utm_campaign, 200),
      utm_content: str(input.utm_content, 200),
      utm_term: str(input.utm_term, 200),
      gclid: str(input.gclid, 200),
      landing_page_url: str(input.landing_page_url, 500),
      page_url: str(input.page_url, 500),
      form_name: "Website Enquiry Form",
      submitted_at: new Date(now).toISOString(),
    },
  };
}
