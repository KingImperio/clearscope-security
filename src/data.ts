export type Sev = "critical" | "high" | "medium" | "low"
export type Finding = { id: string; sev: Sev; area: string; title: string; ev: string; impact: string; fix: string; note?: string; confirmed?: boolean }

export const FINDINGS: Finding[] = [
  { id: "C1", sev: "critical", area: "Legal", title: "Privacy Policy & Terms both return 404", ev: "/privacy-policy → 404 · /terms → 404 · /robots.txt → 404 · /sitemap.xml → 404", impact: "NDPR non-compliance; no lawful basis for collecting BVN/ID; consent link is dead.", fix: "Publish real Privacy Policy + Terms pages (or remove the links).", confirmed: true },
  { id: "C2", sev: "critical", area: "Auth", title: "Account enumeration — registration AND forgot-password", ev: 'register existing phone → 409 "already registered" vs new phone → different error; forgot-password → "code sent" vs "no account found"', impact: "Build a list of real customers; phishing/smishing.", fix: 'Generic responses: "if an account exists, a reset code was sent". Same for signup.', confirmed: true },
  { id: "C3", sev: "critical", area: "UX", title: "Unbranded 404 dead end", ev: 'GET /this-does-not-exist → stock Next.js "404: This page could not be found"; no nav/logo/search/link back', impact: "Users hit a dead link and are stranded out of the funnel.", fix: "Branded 404 with nav, search, and link home." },
  { id: "C4", sev: "critical", area: "Performance", title: "146,156-city DB bundled on every page", ev: "chunk b39adf3f…js = 2,563,337 B gzip / 16,205,944 B raw; 146,156 entries; on every page", impact: "~3.2 MB/page on Nigerian mobile; user data cost; wrecks Core Web Vitals.", fix: "Lazy-load only when the city picker is shown, or serve via API; split chunks.", confirmed: true },
  { id: "C5", sev: "critical", area: "SEO", title: "Zero SEO — fully client-rendered", ev: "raw HTML: no <title>, no meta description, no og:*, no canonical, no JSON-LD; body is a loading shell", impact: "No organic discovery; social previews empty.", fix: "SSR/SSG + titles, meta, OG, canonical, JSON-LD.", confirmed: true },
  { id: "C6", sev: "high", area: "Accessibility", title: "Login modal is a keyboard trap", ev: "Escape doesn't close; no role=dialog/aria-modal; body scroll-locked; Tab escapes modal; axe region violations", impact: "Keyboard + screen-reader users can't use auth; WCAG 2.1 AA failure.", fix: "role=dialog, aria-modal, focus trap, Escape closes, restore focus, aria-labelledby.", confirmed: true },
  { id: "C7", sev: "high", area: "Privacy", title: "BVN + ID collected without consent; weak validation", ev: 'no "I agree" checkbox; required="false" despite UI; BVN slice(0,11); DOB text input; Privacy link → 404', impact: "Collecting sensitive KYC without documented consent; client-only checks trivially bypassed.", fix: "Consent checkbox; server-side BVN/DOB/phone validation; real date input; working privacy link.", confirmed: true },
  { id: "C8", sev: "high", area: "UX", title: "Contact email inconsistent", ev: "Contact page: info@fintrage.com.ng · Footer/Solutions: customerservice@fintrage.com.ng", impact: "Customers email the wrong address and never get a reply.", fix: "Pick one address; make it consistent everywhere.", confirmed: true },
  { id: "C9", sev: "high", area: "Broken link", title: "LinkedIn footer link → 404", ev: "linkedin.com/in/fintrage-limited-236707346 → 404; correct: linkedin.com/company/fintrage-nigeria-limited/", impact: "Dead social-proof link; credibility.", fix: "Update the URL.", confirmed: true },
  { id: "C10", sev: "high", area: "Security", title: "No security headers → clickjacking", ev: "no CSP, no X-Frame-Options, no X-Content-Type-Options, no Referrer-Policy, no Permissions-Policy; API has no headers; live PoC frames the real site", impact: "Clickjacking, MIME-sniffing, XSS unmitigated; login can be iframed.", fix: "X-Frame-Options: DENY + CSP frame-ancestors 'none' + nosniff + Referrer-Policy + Permissions-Policy; helmet.", confirmed: true },
  { id: "C11", sev: "high", area: "CORS", title: "CORS allows ALL methods on every endpoint", ev: "Access-Control-Allow-Methods: GET,HEAD,PUT,PATCH,POST,DELETE; origin still locked; DELETE/PATCH/PUT → 404", note: "NOT exploitable cross-origin as tested (origin locked; foreign/null origin blocked). Sloppy, not Critical.", impact: "Unnecessary attack surface; exploitable if a future route adds DELETE/PATCH.", fix: "Restrict allowed methods to used verbs; keep origin lock.", confirmed: true },
  { id: "C12", sev: "high", area: "Auth", title: "No rate limiting on login", ev: "40 rapid attempts → all 400, none blocked; no Retry-After/X-RateLimit; ~0.79 req/s → ~68,501/day/IP; live: 30 wrong + correct → 200, 0 blocked", impact: "Brute-force / credential-stuffing; account takeover.", fix: "express-rate-limit per IP + identifier; lockout w/ backoff; CAPTCHA after N; generic error; alerting.", confirmed: true },
  { id: "C13", sev: "high", area: "Info disclosure", title: "Backend leaks routing info", ev: 'GET /api/v1/nonexistent → {"message":"Route /api/v1/nonexistent not found"}', note: "Reconnaissance only; no access granted.", impact: "Maps API surface.", fix: "Generic 404 message; don't echo input.", confirmed: true },
  { id: "C14", sev: "medium", area: "Performance", title: "Images not truly responsive", ev: "hero 1473×668 shown at 532×399; originals shipped un-resized", impact: "Mobile data waste; slower load.", fix: "next/image with sizes; serve right-sized variants." },
  { id: "C15", sev: "medium", area: "Content", title: "FAQ typo", ev: '"Does Fintrage operate nationwide??"', impact: "Polish.", fix: "Remove double ?.", confirmed: true },
  { id: "C16", sev: "medium", area: "PWA", title: "Not PWA-ready", ev: "manifest.json → 404; apple-touch-icon → 404", impact: "No installability.", fix: "Add manifest + icons.", confirmed: true },
  { id: "C17", sev: "medium", area: "Compliance", title: "Unverifiable trust claims", ev: '"hundreds of customers… exceeding one million dollars"; no CBN licence no; no RC; FAQ says "registered money lender" w/o licence number', impact: "Regulatory + trust risk.", fix: "Display licence/registration numbers; substantiate claims.", confirmed: true },
  { id: "C18", sev: "medium", area: "Infrastructure", title: "Backend on Render PaaS", ev: "x-render-origin-server: Render; hobby tier sleeps; not ideal for a financial API", impact: "Cold starts; reliability; data residency.", fix: "Move to always-on infra; evaluate data protection requirements.", confirmed: true },
  { id: "C19", sev: "critical", area: "JWT", title: "Activation token contains plaintext password + code", ev: 'decoded JWT: { user:{ bvn, "password":"Fintrage2024!" }, "activationCode":"8968" }; signed not encrypted; activation works without SMS', impact: "Credential disclosure; activation bypass; XSS/log/proxy reads it; password reuse.", fix: "Never embed password/code; random activation id; send code by SMS/email only.", confirmed: true },
  { id: "C20", sev: "critical", area: "Data exposure", title: "/me returns the bcrypt password hash", ev: 'GET /api/v1/me → "password":"$2a$10$QOQ/lPwm.TFt0Uahedq1je…" + bvn + idCard', impact: "Offline password cracking; session → hash.", fix: "Mongoose select:false; serializer whitelist; strip password.", confirmed: true },
  { id: "C21", sev: "critical", area: "KYC", title: "KYC documents public on Cloudinary", ev: "idCard.url → GET res.cloudinary.com/fintrage/…/documents/….png → HTTP 200 no auth; byte-identical; cache-control public immutable 30d", impact: "Mass KYC/ID exposure; NDPR; one leaked URL = permanent public document.", fix: "Authenticated delivery; short-lived signed URLs; store public_id only; authorized proxy; purge public.", confirmed: true },
  { id: "C22", sev: "high", area: "Validation", title: "Signup accepts passwords activation rejects", ev: 'register Fintrage2024 → 201; activate → 400 "must contain … one special character"; account created, never activatable', impact: "Stranded users; support load; false sense of validation.", fix: "Validate once server-side at signup; same rule everywhere.", confirmed: true },
]

export const SEV_COLORS: Record<Sev, string> = { critical: "var(--cw-orange)", high: "oklch(0.8 0.15 85)", medium: "var(--cw-cyan)", low: "oklch(0.66 0.022 268)" }

export const PHASES = [
  { title: "Recon & OSINT", detail: "Map the org, tech stack, exposed endpoints, JS bundles for secrets/endpoints, subdomains, anything leaked. No touching anything yet." },
  { title: "Scope & authorization", detail: "Confirm written permission and boundaries before any active test. In-scope, out-of-scope, rules of engagement, named contact. No authorization, no test." },
  { title: "Attack-surface mapping", detail: "Crawl every route; inventory APIs; map auth flows; identify third parties (Cloudinary, NextAuth, Render); inspect client-side bundles." },
  { title: "Threat modeling", detail: "For each surface, ask what an attacker would do: enumeration, brute force, clickjacking, CORS, IDOR, logic abuse, token leaks. Rank by likelihood × impact." },
  { title: "Exploitation", detail: "Prove it, don't break it. Smallest possible request on a test account we own. No third-party data, no DoS, no production writes, no lateral movement." },
  { title: "Post-exploitation & ATO", detail: "What does a foothold buy? token leak → activation bypass → session → profile/BVN/hash; clickjacking → credential capture; brute-force → login." },
  { title: "Reporting & remediation", detail: "Evidence-first: request, response, screenshot, reproduction. Honest severity. Fix order by risk reduction per hour. No padding." },
  { title: "Retest & verification", detail: "After fixes, re-run the exact checks. A finding isn't done until the proof no longer works." },
]

export const TIMELINE = [
  { label: "1 · Legal blocker", title: "Publish Privacy Policy + Terms", desc: "Without these, collecting BVN/ID is unlawful. Fix first." },
  { label: "2 · Credential exposure", title: "Stop leaking secrets", desc: "C19 remove plaintext pw + code from JWT; C20 strip password hash from /me; C21 make KYC docs private; fix password policy (C22)." },
  { label: "3 · Account takeover", title: "C12 rate-limit + lockout + CAPTCHA", desc: "On login/registration/forgot-password. Generic errors. Alerting." },
  { label: "4 · Clickjacking", title: "C10 add frame protection", desc: "X-Frame-Options: DENY + CSP frame-ancestors 'none'. Helmet on Express." },
  { label: "5 · Enumeration", title: "C2 generic auth responses", desc: "Same message for existing/non-existing. Close phone/email harvesting." },
  { label: "6 · Security headers", title: "C10 full header set", desc: "CSP, X-Content-Type-Options, Referrer-Policy, Permissions-Policy. Site + API." },
  { label: "7 · Accessibility", title: "C6 fix login modal", desc: "role=dialog, aria-modal, focus trap, Escape closes, restore focus." },
  { label: "8 · Consent", title: "C7 terms checkbox + server validation", desc: "Consent for BVN/ID; validate BVN/DOB/phone server-side; real date input." },
  { label: "9 · Performance", title: "C4 lazy-load cities", desc: "Split the 16 MB DB; load only when the picker is shown." },
  { label: "10 · SEO", title: "C5 server-side render", desc: "Titles, meta, OG, canonical, JSON-LD." },
  { label: "11 · CORS", title: "C11 restrict methods", desc: "Only used verbs; keep origin lock." },
  { label: "12 · Cleanup", title: "C8/C9/C13/C14–C18", desc: "Email consistency, LinkedIn, generic 404s, responsive images, PWA, trust claims, infra, content." },
]

export const CHECKLIST = [
  "Remove `password` from all API responses (Mongoose select:false + serializer)",
  "Never embed password or activation code in JWTs; use random activation ids",
  "Validate password server-side once at signup; same rule everywhere",
  "Rate-limit + lockout + CAPTCHA on login/registration/reset",
  "Generic auth responses (no enumeration)",
  "X-Frame-Options: DENY + CSP frame-ancestors 'none'",
  "Full CSP, X-Content-Type-Options, Referrer-Policy, Permissions-Policy",
  "Restrict CORS methods + locked origin; SameSite + HttpOnly + Secure cookies",
  "Make Cloudinary docs private; signed short-lived URLs; store public_id only",
  "Publish Privacy Policy + Terms; consent checkbox for BVN/ID",
  "Branded 404; robots.txt; sitemap.xml",
  "SSR/SSG + meta + OG + canonical + JSON-LD",
  "Login modal accessibility (focus trap, Escape, role=dialog)",
  "Strip secrets from JS bundles; no source maps in prod",
  "Login + API monitoring + alerting on bursts",
]

export const CHART_COLORS = ["var(--cw-orange)", "var(--cw-cyan)", "var(--cw-green)", "oklch(0.8 0.15 85)", "oklch(0.72 0.18 300)"]
