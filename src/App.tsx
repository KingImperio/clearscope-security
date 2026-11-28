import { useEffect, useMemo, useRef, useState } from "react"
import {
  Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, XAxis, YAxis,
} from "recharts"
import {
  ArrowUpRight, Check, ChevronRight, Download, ExternalLink, Frame, KeyRound,
  Lock, Search, ShieldCheck, ShieldX, Terminal, Zap, CheckCircle2, FileWarning,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Separator } from "@/components/ui/separator"
import { Progress } from "@/components/ui/progress"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"

import { FINDINGS, SEV_COLORS, PHASES, TIMELINE, CHECKLIST, CHART_COLORS, type Sev } from "./data"

const NAV = [["what","Capabilities"],["method","Method"],["case","Case study"],["live","Live"],["legal","Legal"],["fix","Fix"],["ethics","Ethics"]]

/* ---------- scroll reveal ---------- */
function useScrollReveal() {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal="1"]'))
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target) } })
    }, { threshold: 0.08 })
    els.forEach(el => io.observe(el))
    const t = setTimeout(() => els.forEach(el => el.classList.add("in")), 800)
    return () => { io.disconnect(); clearTimeout(t) }
  }, [])
}
const reveal = { "data-reveal": "1" } as const

/* ---------- JWT ---------- */
const b64urlDecode = (s: string) => { s = s.replace(/-/g,"+").replace(/_/g,"/"); s += "=".repeat((4-(s.length%4))%4); return decodeURIComponent(escape(atob(s))) }
const b64urlEncode = (o: unknown) => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")

export default function App() {
  useScrollReveal()

  const counts = useMemo(() => {
    const c: Record<Sev, number> = { critical: 0, high: 0, medium: 0, low: 0 }
    FINDINGS.forEach(f => { c[f.sev]++ })
    return c
  }, [])

  const sevData = useMemo(() => ([
    { name: "Critical", value: counts.critical, key: "critical" },
    { name: "High", value: counts.high, key: "high" },
    { name: "Medium", value: counts.medium, key: "medium" },
    { name: "Low", value: counts.low, key: "low" },
  ]).filter(d => d.value > 0), [counts])

  const sevConfig: ChartConfig = {
    critical: { label: "Critical", color: SEV_COLORS.critical },
    high: { label: "High", color: SEV_COLORS.high },
    medium: { label: "Medium", color: SEV_COLORS.medium },
    low: { label: "Low", color: SEV_COLORS.low },
  }

  return (
    <div className="min-h-screen bg-background text-foreground antialiased lg:pl-72">
      <a href="#main" className="sr-only z-[100] rounded-md bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus-visible:outline focus-visible:outline-2">Skip to content</a>

      {/* ================= NAV — left "line-stack" sidebar ================= */}
      <SideNav />

      <a id="top" />

      <main id="main" className="contents">
      {/* ================= HERO ================= */}
      <section className="relative overflow-hidden border-b border-border/60">
        {/* backdrop */}
        <div className="absolute inset-0 line-grid" />
        <div className="absolute inset-0" style={{ background: "radial-gradient(900px 500px at 78% -5%, oklch(0.74 0.185 38 / .18), transparent 60%), radial-gradient(700px 500px at -5% 90%, oklch(0.72 0.13 200 / .14), transparent 55%)" }} />
        {/* floating shapes */}
        <div className="pointer-events-none absolute -right-16 top-24 size-72 blob bg-primary/15 blur-2xl anim-float" />
        <div className="pointer-events-none absolute left-[-60px] bottom-10 size-56 blob-2 bg-accent/12 blur-2xl anim-float-rot" />
        <div className="pointer-events-none absolute right-[18%] bottom-[-50px] size-40 shard bg-primary/20 blur-xl anim-float" />
        {/* rotating ring */}
        <svg className="pointer-events-none absolute right-8 top-32 size-64 opacity-[.35] anim-spin-slow hidden lg:block" viewBox="0 0 200 200" fill="none">
          <circle cx="100" cy="100" r="92" stroke="oklch(0.74 0.185 38 / .5)" strokeWidth="1" strokeDasharray="4 10" />
          <circle cx="100" cy="100" r="70" stroke="oklch(0.72 0.13 200 / .4)" strokeWidth="1" />
          <circle cx="100" cy="100" r="48" stroke="oklch(0.74 0.185 38 / .5)" strokeWidth="1" strokeDasharray="2 8" />
        </svg>

        <div className="relative mx-auto grid max-w-7xl gap-12 px-5 pt-20 pb-24 lg:grid-cols-[1.25fr_.95fr] lg:items-center lg:pt-28 lg:pb-32">
          <div className="anim-rise">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3.5 py-1.5 font-mono text-[12px] font-semibold uppercase tracking-[0.16em] text-primary">
              <ShieldCheck className="size-3.5" /> Independent red-team research · 2026
            </div>
            <h1 className="text-[clamp(2.6rem,6vw,4.8rem)] font-semibold leading-[0.98] tracking-tight">
              We broke it.<br />
              <span className="grad-text">We'll show you exactly</span><br />
              <span className="text-primary italic">how.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-muted-foreground leading-relaxed">
              Most security write-ups tell you there's a problem. <span className="text-foreground font-medium">We show you the request, the response, and the screenshot.</span> We test what's <em>really</em> there — not what you told us is there. The output isn't fear; it's a list of things you can fix, in order, with proof.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button size="lg" className="rounded-full px-6 shadow-lg shadow-primary/20" asChild><a href="#case">See the case study <ChevronRight className="size-4" /></a></Button>
              <Button size="lg" variant="outline" className="rounded-full px-6" asChild><a href="#live">View live evidence</a></Button>
              <Button size="lg" variant="ghost" className="rounded-full px-6" asChild><a href="#contact">Scope an engagement</a></Button>
            </div>
          </div>

          {/* live terminal — rotated, not a plain square */}
          <div className="relative anim-rise" style={{ animationDelay: ".15s" }}>
            <div className="absolute -inset-3 rounded-3xl bg-gradient-to-br from-primary/20 to-accent/10 blur-xl" />
            <div className="relative rotate-[-1.5deg] rounded-2xl border border-border bg-[oklch(0.12_0.02_268)] p-5 shadow-2xl">
              <div className="flex items-center gap-1.5">
                <span className="size-3 rounded-full bg-[#ff5f57]" /><span className="size-3 rounded-full bg-[#febc2e]" /><span className="size-3 rounded-full bg-[#28c840]" />
                <span className="ml-2 font-mono text-[12px] text-muted-foreground inline-flex items-center gap-1.5"><Terminal className="size-3.5" /> clearscope scan</span>
                <span className="ml-auto rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-emerald-400">authorized</span>
              </div>
              <pre className="mt-4 overflow-x-auto font-mono text-[11.5px] leading-relaxed text-[oklch(0.85_0.02_268)] whitespace-pre-wrap break-words">
<span className="text-muted-foreground">$ clearscope scan target --scope=authorized</span>{`\n\n`}<span className="text-muted-foreground">[+] recon        </span><span className="text-emerald-400">ok</span>{`\n`}<span className="text-muted-foreground">[+] auth model   </span><span className="text-emerald-400">mapped</span>{`\n`}<span className="text-muted-foreground">[!] rate limit   </span><span className="text-primary">NONE on /login</span>{`\n`}<span className="text-muted-foreground">[!] clickjacking </span><span className="text-primary">site is framable</span>{`\n`}<span className="text-muted-foreground">[!] token leak   </span><span className="text-primary">plaintext pw in JWT</span>{`\n`}<span className="text-muted-foreground">[!] kyc exposure </span><span className="text-primary">public cloudinary docs</span>{`\n\n`}<span className="text-amber-400">[!] verdict</span> <span className="text-foreground">account takeover: 5 min</span>{`\n`}<span className="text-emerald-400">[+] report</span> evidence + fix order attached{`\n`}<span className="text-muted-foreground">$</span> <span className="text-foreground anim-blink">▌</span></pre>
            </div>
            {/* floating stat chip */}
            <div className="absolute -bottom-4 -left-4 rotate-2 rounded-2xl border border-border bg-card px-4 py-3 shadow-xl hover-lift">
              <div className="text-2xl font-semibold text-primary">49,177</div>
              <div className="font-mono text-[12px] uppercase tracking-wider text-muted-foreground">attempts / day / IP</div>
            </div>
            <div className="absolute -top-3 -right-3 -rotate-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 shadow-xl hover-lift">
              <div className="font-mono text-[12px] uppercase tracking-wider text-emerald-400">0 third-party data</div>
            </div>
          </div>
        </div>

        {/* marquee strip */}
        <div className="relative border-t border-border/60 py-3 bg-background/50 backdrop-blur">
          <div className="marquee">
            <div className="marquee-track font-mono text-[12px] uppercase tracking-[0.16em] text-muted-foreground">
              {["No rate limiting","Clickjacking","JWT leaks plaintext","Public KYC","Account enumeration","Missing security headers","Broken auth","Honest severity","Authorized testing only"].concat(["No rate limiting","Clickjacking","JWT leaks plaintext","Public KYC","Account enumeration","Missing security headers","Broken auth","Honest severity","Authorized testing only"]).map((t,i) => <span key={i} className="inline-flex items-center gap-2"><span className="section-mark" />{t}</span>)}
            </div>
          </div>
        </div>
      </section>

      {/* ================= MANIFESTO ================= */}
      <section className="relative overflow-hidden border-b border-border/60 bg-[oklch(0.12_0.02_268)] text-foreground py-20">
        <div className="absolute inset-0 dot-grid" />
        <div className="absolute left-0 top-0 h-full w-1.5 bg-gradient-to-b from-primary via-accent to-primary" />
        <div className="relative mx-auto max-w-4xl px-6" {...reveal}>
          <p className="mb-3 font-mono text-[12px] uppercase tracking-[0.2em] text-primary">Our position</p>
          <p className="text-[clamp(1.6rem,3.4vw,2.6rem)] font-semibold leading-tight tracking-tight">
            We are not here to sell you fear. We are here to show you the <span className="text-primary">floor</span> of what an attacker can do — and prove the <span className="text-accent">ceiling</span> with receipts.
          </p>
          <p className="mt-4 max-w-2xl text-muted-foreground">No scare-words. No inflated severities. No "could" without a "here's the output." If we couldn't test something, we say so. If a finding isn't exploitable, we tell you <em>why</em>. You can reproduce everything we claim.</p>
        </div>
      </section>

      {/* ================= CAPABILITIES (asymmetric bento) ================= */}
      <section id="what" className="relative border-b border-border/60 py-20">
        <div className="mx-auto max-w-7xl px-5">
          <SectionHead kicker="Capabilities" title="What we test" desc="Depth over checklist. We go past the obvious into the logic, the auth chain, and the things that only break when you try to break them." />

          {/* asymmetric bento, not a uniform grid */}
          <div className="mt-10 grid gap-4 md:grid-cols-4 auto-rows-[minmax(150px,auto)] stagger">
            {CAPS.map((c, i) => {
              const span = c.span || "md:col-span-1"
              return (
                <Card key={i} className={`hover-lift sheen notch border-border/70 bg-card ${span}`}>
                  <CardContent className="pt-6 h-full flex flex-col">
                    <div className={`grid place-items-center rounded-2xl border border-border bg-muted/50 text-primary mb-3 ${c.big ? "size-14" : "size-11"}`}>{c.icon}</div>
                    <CardTitle className="text-base">{c.t}</CardTitle>
                    <CardDescription className="mt-1.5 text-sm leading-relaxed">{c.d}</CardDescription>
                    <p className="mt-auto pt-3 font-mono text-[12px] uppercase tracking-wider text-muted-foreground">{c.m}</p>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>
      </section>

      {/* ================= METHOD (horizontal kill chain) ================= */}
      <section id="method" className="relative border-b border-border/60 bg-muted/20 py-20 overflow-hidden">
        <div className="mx-auto max-w-7xl px-5">
          <SectionHead kicker="Methodology" title="The kill chain, evidence at every stage" desc="Scope first, proof always. We document what we tried, what worked, what didn't, and what we couldn't verify." />
          <div className="mt-10 flex gap-4 overflow-x-auto pb-4 snap-x">
            {PHASES.map((p, i) => (
              <div key={p.title} className="snap-start shrink-0 w-[260px] rounded-2xl border border-border/70 bg-card p-5 hover-lift relative" {...reveal} style={{ animationDelay: `${i*0.05}s` }}>
                {/* connector */}
                {i < PHASES.length - 1 && <div className="absolute top-9 -right-4 hidden h-[2px] w-4 bg-gradient-to-r from-primary to-transparent md:block" />}
                <div className="grid size-9 place-items-center rounded-xl border border-border bg-muted font-mono text-xs text-primary">{String(i+1).padStart(2,"0")}</div>
                <h3 className="mt-4 text-sm font-semibold">{p.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{p.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= CASE STUDY ================= */}
      <section id="case" className="relative border-b border-border/60 py-20">
        <div className="mx-auto max-w-7xl px-5">
          <SectionHead kicker="Case study" title="The Fintrage engagement" desc="Full-stack, bottom-up. Mapped every page, auth flow, and API; ran axe-core; inspected 28 JS chunks; probed CORS/rate-limit/enumeration; then registered a QA account and took it over. 22 findings. Nothing touched that belongs to a real customer." />

          {/* big stat row, asymmetric */}
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 stagger">
            <Stat n={FINDINGS.length} label="Findings" accent />
            <Stat n={counts.critical} label="Critical" accent />
            <Stat n={counts.high} label="High" />
            <Stat n={counts.medium} label="Medium" />
          </div>

          {/* charts */}
          <div className="mt-8 grid gap-4 lg:grid-cols-[1fr_1.1fr]">
            <Card className="hover-lift border-border/70">
              <CardHeader><CardTitle className="text-sm">Severity distribution</CardTitle><CardDescription>8 critical · 9 high · 5 medium</CardDescription></CardHeader>
              <CardContent>
                <ChartContainer config={sevConfig} className="mx-auto h-[260px] w-full">
                  <PieChart>
                    <ChartTooltip content={<ChartTooltipContent nameKey="name" />} />
                    <Pie data={sevData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={92} strokeWidth={3} paddingAngle={2}>
                      {sevData.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                    </Pie>
                    <ChartLegend content={<ChartLegendContent nameKey="name" />} />
                  </PieChart>
                </ChartContainer>
              </CardContent>
            </Card>

            <Card className="hover-lift border-border/70">
              <CardHeader><CardTitle className="text-sm">Cost of inaction vs cost to fix</CardTitle><CardDescription>₦m · statutory max + tail risk vs ~1 day engineering</CardDescription></CardHeader>
              <CardContent>
                <ChartContainer config={{ exposure: { label: "Exposure (₦m)", color: SEV_COLORS.critical }, fix: { label: "Fix cost (₦m)", color: SEV_COLORS.medium } }} className="h-[260px] w-full">
                  <BarChart data={[
                    { name:"Fix", exposure:0, fix:2 }, { name:"Fine", exposure:10, fix:0 }, { name:"Remediate", exposure:40, fix:0 }, { name:"Fraud", exposure:50, fix:0 }, { name:"Compensate", exposure:500, fix:0 },
                  ]} margin={{ top:8, right:8, bottom:0, left:0 }}>
                    <defs>
                      <linearGradient id="barOrange" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="oklch(0.8 0.18 45)" /><stop offset="100%" stopColor="oklch(0.66 0.185 38)" /></linearGradient>
                      <linearGradient id="barCyan" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="oklch(0.8 0.13 200)" /><stop offset="100%" stopColor="oklch(0.66 0.13 200)" /></linearGradient>
                    </defs>
                    <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="oklch(0.955 0.012 88 / .1)" />
                    <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={11} stroke="oklch(0.66 0.022 268)" />
                    <YAxis tickLine={false} axisLine={false} fontSize={11} width={44} stroke="oklch(0.66 0.022 268)" />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <ChartLegend content={<ChartLegendContent />} />
                    <Bar dataKey="exposure" radius={[6,6,0,0]} fill="url(#barOrange)" />
                    <Bar dataKey="fix" radius={[6,6,0,0]} fill="url(#barCyan)" />
                  </BarChart>
                </ChartContainer>
              </CardContent>
            </Card>
          </div>

          {/* ================= FINDINGS — numbered wall ================= */}
          <FindingsExplorer counts={counts} />

          <Separator className="my-12" />

          {/* two dangerous — asymmetric, not two squares */}
          <p className="mb-2 font-mono text-[12px] uppercase tracking-[0.18em] text-primary">The two that matter most</p>
          <h3 className="text-2xl font-semibold tracking-tight">Show your client these two</h3>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">Everything else is important. These two turn a bad Tuesday into a headline. Both are fixable in a day.</p>

          <div className="mt-6 grid gap-4 lg:grid-cols-[1.1fr_.9fr]">
            <DangerCard id="C10" tag="Clickjacking" title="Your login can be wrapped in a transparent iframe" icon={<Frame className="size-5" />}
              body="No X-Frame-Options, no CSP frame-ancestors. We loaded the real site inside an attacker page at 6% opacity. A fake 'claim your bonus' button sits on top of your real Login. The user types into your real form — and never knows."
              fix="X-Frame-Options: DENY + CSP frame-ancestors 'none'" href="/clearscope-security/demo/clickjack.html" label="Open live PoC" />

            {/* live sandbox in a shadcn Dialog */}
            <Dialog>
              <DialogTrigger asChild><Button variant="outline" size="sm" className="rounded-full w-full sm:w-auto mt-1">Open live sandbox</Button></DialogTrigger>
              <DialogContent className="max-w-3xl bg-card border-border">
                <DialogHeader><DialogTitle>Clickjacking sandbox</DialogTitle><DialogDescription>The real site framed inside an attacker page.</DialogDescription></DialogHeader>
                <iframe title="Clickjacking PoC" src="/clearscope-security/demo/clickjack.html" className="h-[60vh] w-full rounded-lg border border-border" />
              </DialogContent>
            </Dialog>
            <DangerCard id="C12" tag="No rate limiting" title="Unlimited password guesses, no lockout" icon={<Zap className="size-5" />}
              body="40 rapid attempts, zero blocks. On our test account: 30 wrong, then correct → HTTP 200. No CAPTCHA, no Retry-After, no alert. Single IP ≈ 49,177 attempts/day. A botnet multiplies it."
              fix="rate-limit + lockout + CAPTCHA + generic errors + alerting" href="/clearscope-security/demo/takeover.html#brute" label="See the 31-attempt chart" />
          </div>
        </div>
      </section>

      {/* ================= LIVE ================= */}
      <section id="live" className="relative border-b border-border/60 bg-muted/20 py-20">
        <div className="mx-auto max-w-7xl px-5">
          <SectionHead kicker="Live evidence" title="Walk the chain yourself" desc="Reconstructed from real production responses. No real customer data. Then try the interactive proofs." />

          <Tabs defaultValue="chain" className="mt-10">
            <TabsList className="flex-wrap rounded-full bg-card border border-border p-1 h-auto">
              <TabsTrigger value="chain" className="rounded-full">Account-takeover chain</TabsTrigger>
              <TabsTrigger value="jwt" className="rounded-full">JWT decoder (C19)</TabsTrigger>
              <TabsTrigger value="brute" className="rounded-full">Brute-force sim (C12)</TabsTrigger>
            </TabsList>

            <TabsContent value="chain" className="mt-6">
              <div className="rounded-2xl border border-border/70 bg-card overflow-hidden">
                {[
                  { n:"1", t:"Register a QA account", s:"201", body:'POST /api/v1/registration\n{ "natureOfWork": "employed", "password": "Fintrage2024!", "bvn": "00000000000", "idCard": "data:image/png;base64,…" }\n\nHTTP 201 { "success": true, "activationToken": "eyJhbGciOi…" }' },
                  { n:"2", t:"Decode the activation token", s:"C19", body:'payload = json.loads(b64decode(token.split(".")[1]))\n\n{ "user": { "bvn": "00000000000", "password": "Fintrage2024!" }, "activationCode": "8968" }\n\nJWT is signed, not encrypted.' },
                  { n:"3", t:"Activate using the leaked code", s:"201", body:'POST /api/v1/activate-user\n{ "activation_token": "eyJ…", "activation_code": "8968" }\n\nHTTP 201 { "success": true }   // no SMS received' },
                  { n:"4", t:"Log in", s:"200", body:'POST /api/v1/login\nHTTP 200 Set-Cookie: access_token=eyJ…; HttpOnly; Secure; SameSite=Lax' },
                  { n:"5", t:"Read the profile", s:"C20", body:'GET /api/v1/me\n{ "user": { "bvn": "00000000000", "password": "$2a$10$QOQ/lPwm.TFt0Uahedq1je…", "role": "applicant", "idCard": { "url": "https://res.cloudinary.com/…png" } } }' },
                ].map(step => (
                  <div key={step.n} className="grid grid-cols-[56px_1fr] gap-3 border-b border-border/60 p-5 last:border-b-0 hover:bg-muted/30 transition-colors">
                    <div className="grid size-11 place-items-center rounded-xl border border-border bg-muted font-mono text-sm font-bold text-primary">{step.n}</div>
                    <div>
                      <div className="flex items-center gap-2"><h4 className="text-sm font-semibold">{step.t}</h4><Badge variant="secondary" className="font-mono text-[12px]">{step.s}</Badge></div>
                      <pre className="mt-2 overflow-x-auto rounded-lg bg-[oklch(0.12_0.02_268)] p-3 font-mono text-[12px] leading-relaxed text-[oklch(0.85_0.02_268)] whitespace-pre-wrap break-words">{step.body}</pre>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button variant="outline" size="sm" className="rounded-full" asChild><a href="/clearscope-security/demo/takeover.html" target="_blank">Full takeover evidence (C19–C22) <ExternalLink className="size-3.5" /></a></Button>
                <Button variant="outline" size="sm" className="rounded-full" asChild><a href="/clearscope-security/demo/" target="_blank">C10 + C12 hub <ExternalLink className="size-3.5" /></a></Button>
                <Button variant="outline" size="sm" className="rounded-full" asChild><a href="/clearscope-security/audit.html" target="_blank">22-finding report <ExternalLink className="size-3.5" /></a></Button>
              </div>
            </TabsContent>
            <TabsContent value="jwt" className="mt-6"><JwtDemo /></TabsContent>
            <TabsContent value="brute" className="mt-6"><BruteSim /></TabsContent>
          </Tabs>
        </div>
      </section>

      {/* ================= LEGAL ================= */}
      <section id="legal" className="relative border-b border-border/60 py-20">
        <div className="mx-auto max-w-7xl px-5">
          <SectionHead kicker="If it's reported legally" title="What this can cost — and who pays" desc="The fine is the smallest number on the page. The tail risks aren't. Statutory basis below; estimates with assumptions stated, not legal advice." />

          <div className="mt-8 grid gap-4 md:grid-cols-[1.2fr_.8fr]">
            <Card className="hover-lift border-border/70"><CardHeader><CardTitle className="text-base">Nigeria Data Protection Act 2023</CardTitle></CardHeader><CardContent className="text-sm text-muted-foreground">Controller of major importance: the <span className="text-foreground font-medium">higher of ₦10,000,000 or 2% of annual gross revenue</span>. Others: higher of ₦2m or 2%. Plus remediation orders, audit costs, and <span className="text-foreground font-medium">compensation to data subjects</span>. Criminal offences; directors personally liable where committed with their consent/connivance.</CardContent></Card>
            <Card className="hover-lift border-border/70 bg-primary/5 border-primary/20"><CardHeader><CardTitle className="text-base">Lagos money-lending licence</CardTitle></CardHeader><CardContent className="text-sm text-muted-foreground">A lender operating without/outside licence faces fines, prosecution, and <span className="text-foreground font-medium">loss of the licence</span> — for a lender, existential. FCCPC can also enforce consumer-protection rules and delist products.</CardContent></Card>
          </div>

          <Card className="mt-4 border-border/70"><CardContent className="p-0">
            <Table>
              <TableHeader><TableRow><TableHead>Cost bucket</TableHead><TableHead>Low</TableHead><TableHead>Likely</TableHead><TableHead>Severe</TableHead></TableRow></TableHeader>
              <TableBody>
                {[["NDPA fine","₦10m","₦10m–₦30m","2% of revenue +"],["Customer compensation (per record)","₦20k × N","₦100k × N","₦500k+ × N"],["Breach remediation","₦10m","₦40m","₦100m+"],["Fraud losses from account takeover","₦5m","₦50m","₦200m+"],["Investigation + audit costs","₦2m","₦10m","₦30m+"]].map((r,i) => (
                  <TableRow key={i} className="hover:bg-muted/30"><TableCell className="font-medium">{r[0]}</TableCell><TableCell className="font-mono text-xs text-muted-foreground">{r[1]}</TableCell><TableCell className="font-mono text-xs text-muted-foreground">{r[2]}</TableCell><TableCell className="font-mono text-xs text-muted-foreground">{r[3]}</TableCell></TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent></Card>

          <div className="mt-4 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5 text-sm text-amber-100">
            <p><span className="font-semibold">Worked example (10,000 records, ~₦200m revenue):</span> Low ~₦150m · Likely ~₦1.1bn (dominated by compensation) · Severe ₦5bn+ plus licence risk. The fine is capped; <span className="font-semibold">10,000 people claiming for a leaked BVN + ID is not.</span></p>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <Card className="hover-lift border-border/70"><CardHeader><CardTitle className="text-base">The company</CardTitle></CardHeader><CardContent className="text-sm text-muted-foreground">Fine + investigation + compensation + remediation + fraud + lost business. A documented audit shared in writing turns "we didn't know" into <span className="text-foreground font-medium">"knew or ought to have known"</span> — feeding punitive awards.</CardContent></Card>
            <Card className="hover-lift border-border/70"><CardHeader><CardTitle className="text-base">The developer</CardTitle></CardHeader><CardContent className="text-sm text-muted-foreground"><span className="text-foreground font-medium">Employee:</span> company carries regulatory liability; dismissal + career. <span className="text-foreground font-medium">Contractor:</span> breach + negligence, capped only if contract caps. <span className="text-foreground font-medium">Director:</span> personal NDPA liability. Criminal prosecution of devs is rare; defence + contract claim + reputation is not.</CardContent></Card>
          </div>

          <Card className="mt-4 border-emerald-500/30 bg-emerald-500/5"><CardContent className="pt-6 text-sm"><span className="font-semibold text-emerald-400">The asymmetry.</span> Fix everything: <span className="font-semibold">~1–2 days of work</span>. Do nothing and get reported: <span className="font-semibold text-primary">₦150m–₦5bn+</span>, plus licence risk. <span className="text-muted-foreground">Not legal advice — get Nigerian counsel.</span></CardContent></Card>
        </div>
      </section>

      {/* ================= FIX ================= */}
      <section id="fix" className="relative border-b border-border/60 bg-muted/20 py-20">
        <div className="mx-auto max-w-7xl px-5">
          <SectionHead kicker="Remediation" title="Fix order — what to do Monday" desc="Ordered by risk reduction per hour spent. Ship the top four before launch; the rest this sprint." />

          {/* staggered timeline, not a plain list */}
          <div className="mt-10 relative">
            <div className="absolute left-[7px] top-2 bottom-2 w-[2px] bg-gradient-to-b from-primary via-accent to-border" />
            <div className="grid gap-0 sm:grid-cols-2 lg:grid-cols-3">
              {TIMELINE.map((t, i) => (
                <div key={i} className={`relative pb-6 pl-7 pr-3 ${i < 4 ? "" : ""}`} {...reveal}>
                  <span className={`absolute left-0 top-1.5 size-3.5 rounded-full border-[3px] border-background ${i < 4 ? "bg-primary shadow-[0_0_0_3px] shadow-primary/25" : "bg-card ring-1 ring-border"}`} />
                  <p className="font-mono text-[12px] uppercase tracking-wider text-muted-foreground">{t.label}</p>
                  <p className="mt-0.5 font-semibold">{t.title}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{t.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <Separator className="my-12" />
          <Checklist />
        </div>
      </section>

      {/* ================= ETHICS ================= */}
      <section id="ethics" className="relative border-b border-border/60 py-20">
        <div className="mx-auto max-w-7xl px-5">
          <SectionHead kicker="How we operate" title="Ethics & scope, plainly" desc="The output of a good test is trust. Here's the part most vendors hide." />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 stagger">
            {ETHICS.map(([t,d],i) => (
              <Card key={i} className="hover-lift border-border/70 bg-card"><CardContent className="pt-6"><span className="mb-2 inline-block rounded-md bg-primary/10 px-2 py-1 font-mono text-[12px] uppercase tracking-wider text-primary">{t}</span><p className="text-sm text-muted-foreground">{d}</p></CardContent></Card>
            ))}
          </div>
        </div>
      </section>

      {/* ================= CONTACT ================= */}
      <section id="contact" className="relative overflow-hidden py-20">
        <div className="absolute inset-0 line-grid" />
        <div className="absolute inset-0" style={{ background:"radial-gradient(700px 400px at 80% 10%, oklch(0.74 0.185 38 / .12), transparent 60%)" }} />
        <div className="relative mx-auto grid max-w-7xl gap-10 px-5 md:grid-cols-[1fr_1.1fr]">
          <div {...reveal}>
            <p className="mb-2 font-mono text-[12px] uppercase tracking-[0.18em] text-primary">Scope an engagement</p>
            <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">Tell us what to break</h2>
            <p className="mt-3 max-w-md text-muted-foreground">A web app, an API, a mobile flow, a full red team. We'll scope it, get written authorization, and come back with receipts and a fix order.</p>
            <ul className="mt-6 space-y-2.5 text-sm text-muted-foreground">
              {["Fixed scope + timeline, no hourly surprise","Evidence-first report, reproducible steps","Remediation support + retest","We work on your authorized test environment"].map((x,i) => (
                <li key={i} className="flex items-center gap-2.5"><span className="grid size-5 place-items-center rounded-full bg-primary/15 text-primary"><ChevronRight className="size-3" /></span>{x}</li>
              ))}
            </ul>
          </div>
          <Card className="border-border/70 bg-card/80 backdrop-blur" {...reveal}>
            <CardHeader><CardTitle>Send us the brief</CardTitle><CardDescription>Authorization required. Don't include secrets in the form.</CardDescription></CardHeader>
            <CardContent><ContactForm /></CardContent>
          </Card>
        </div>
      </section>

      </main>

      {/* ================= FOOTER ================= */}
      <footer className="relative border-t border-border/60 bg-[oklch(0.12_0.02_268)] py-12 text-sm text-muted-foreground">
        <div className="mx-auto max-w-7xl px-5">
          <div className="flex flex-wrap justify-between gap-8">
            <div><div className="font-mono font-bold text-foreground">CLEARSCOPE SECURITY</div><p className="mt-1.5 max-w-xs text-muted-foreground">Independent red-team research. Evidence first, harm never. Authorized testing only.</p></div>
            <div><p className="mb-2 font-mono text-[12px] uppercase tracking-wider text-foreground">Deep dive</p><ul className="space-y-1.5"><li><a className="hover:text-primary transition-colors" href="/clearscope-security/audit.html" target="_blank">22-finding report</a></li><li><a className="hover:text-primary transition-colors" href="/clearscope-security/demo/takeover.html" target="_blank">Takeover evidence</a></li><li><a className="hover:text-primary transition-colors" href="/clearscope-security/demo/" target="_blank">C10 + C12 hub</a></li></ul></div>
          </div>
          <Separator className="my-6 bg-border" />
          <div className="flex flex-wrap justify-between gap-2 font-mono text-[12px] text-muted-foreground"><span>© 2026 ClearScope Security · demo</span><span>shadcn/ui + shadcn charts · bespoke layout</span></div>
        </div>
      </footer>
    </div>
  )
}

/* ================= subcomponents ================= */
const CAPS = [
  { icon: <ShieldX className="size-5" />, t: "Web application", d: "Input handling, injection, XSS, IDOR, business-logic abuse, session, CSRF/CORS, file upload, race conditions.", m: "OWASP WSTG", span: "md:col-span-2 md:row-span-1", big: true },
  { icon: <KeyRound className="size-5" />, t: "API & backend", d: "Broken auth, mass assignment, excessive data exposure, rate limiting, enumeration, multi-tenant isolation, JWT issues.", m: "REST · GraphQL · WS" },
  { icon: <Lock className="size-5" />, t: "Auth & identity", d: "Login, MFA bypass, recovery, session fixation, OAuth/OIDC, token leaks, enumeration, lockout.", m: "ATO chains" },
  { icon: <Frame className="size-5" />, t: "Clickjacking & framing", d: "X-Frame-Options, CSP frame-ancestors, UI redress, invisible-overlay login theft, drag-and-drop exfiltration.", m: "UI redress" },
  { icon: <Zap className="size-5" />, t: "Rate limiting & brute force", d: "No-lockout testing, credential-stuffing readiness, distributed capacity, CAPTCHA bypass, reset-token brute force.", m: "Measured", span: "md:col-span-1" },
  { icon: <Terminal className="size-5" />, t: "CORS & origin", d: "Misconfigured allow-origin, null origin, credentialed preflight, method breadth, and honest 'is it actually exploitable?' verdicts.", m: "Not just 'warn'" },
  { icon: <FileWarning className="size-5" />, t: "Privacy & data handling", d: "PII exposure, over-broad responses, password hashes in payloads, sensitive data in logs/tokens, KYC/document exposure.", m: "NDPR-aware", span: "md:col-span-2" },
  { icon: <Search className="size-5" />, t: "SEO & client-side", d: "Client-rendered blindness, secrets in JS bundles, source maps, bundle bloat, no security headers, missing landmarks.", m: "Honestly framed" },
  { icon: <CheckCircle2 className="size-5" />, t: "UX & accessibility", d: "Keyboard traps, focus management, contrast, WCAG 2.1 AA, axe-core findings, dead ends.", m: "axe-core" },
]

const ETHICS: [string,string][] = [
  ["Authorization first","We test only in-scope targets with written permission. No exceptions."],
  ["No third-party data","We don't read or keep real customer records. Clearly-labelled test data (fake BVN, 1×1 image); artifacts disposed."],
  ["No destructive testing","No DoS, no data deletion, no production writes beyond a controlled test account, no out-of-scope pivot."],
  ["Honest severity","If a finding isn't exploitable, we say so. CORS 'all methods' with a locked origin isn't Critical."],
  ["We say what we couldn't test","Server-side BVN checks, admin internals, backups — marked clearly, not guessed."],
  ["Not disclosure","No public zero-days. Evidence to you, remediation support, retest confirms closure. No extortion."],
  ["Wilful-disregard timing","We note in writing what's broken. We recommend fixing before it's 'reported legally.'"],
  ["Client controls data","You control the test account and any data you provide. We never attack third parties."],
]

function SectionHead({ kicker, title, desc }: { kicker: string; title: string; desc: string }) {
  return (
    <div {...reveal} className="max-w-3xl">
      <p className="mb-2 inline-flex items-center gap-2 font-mono text-[12px] uppercase tracking-[0.18em] text-primary"><span className="section-mark" />{kicker}</p>
      <h2 className="text-[clamp(1.8rem,3.2vw,2.7rem)] font-semibold tracking-tight">{title}</h2>
      <p className="mt-2 text-muted-foreground leading-relaxed">{desc}</p>
    </div>
  )
}

function Stat({ n, label, accent }: { n: number; label: string; accent?: boolean }) {
  return (
    <Card className="hover-lift border-border/70 bg-card relative overflow-hidden">
      {accent && <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary to-accent" />}
      <CardContent className="pt-7 text-center">
        <div className={`text-5xl font-semibold tracking-tight ${accent ? "text-primary" : ""}`}>{n}</div>
        <div className="mt-1.5 font-mono text-[12px] uppercase tracking-wider text-muted-foreground">{label}</div>
      </CardContent>
    </Card>
  )
}

function DangerCard({ id, tag, title, icon, body, fix, href, label }: { id: string; tag: string; title: string; icon: React.ReactNode; body: string; fix: string; href: string; label: string }) {
  return (
    <Card className="relative overflow-hidden hover-lift border-border/70" {...reveal}>
      <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-primary via-accent to-primary" />
      <CardHeader>
        <Badge variant="destructive" className="w-fit gap-1.5 rounded-full">{icon} {id} · {tag}</Badge>
        <CardTitle className="text-lg">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-sm text-muted-foreground">
        <p>{body}</p>
        <p><span className="font-medium text-foreground">Fix:</span> <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-primary">{fix}</code></p>
        <Button variant="outline" size="sm" className="rounded-full" asChild><a href={href} target="_blank">{label} <ExternalLink className="size-3.5" /></a></Button>
      </CardContent>
    </Card>
  )
}

/* ================= findings explorer (numbered wall) ================= */
function FindingsExplorer({ counts }: { counts: Record<Sev, number> }) {
  const [sev, setSev] = useState<"all" | Sev>("all")
  const [q, setQ] = useState("")
  const list = FINDINGS.filter(f => (sev === "all" || f.sev === sev) && (!q || `${f.id} ${f.title} ${f.ev} ${f.area} ${f.impact}`.toLowerCase().includes(q.toLowerCase())))
  const tabs: { v: "all" | Sev; label: string }[] = [{ v:"all", label:`All ${FINDINGS.length}` },{ v:"critical", label:`Critical ${counts.critical}` },{ v:"high", label:`High ${counts.high}` },{ v:"medium", label:`Medium ${counts.medium}` },{ v:"low", label:`Low ${counts.low}` }]
  return (
    <div className="mt-12" {...reveal}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><p className="mb-1 font-mono text-[12px] uppercase tracking-[0.18em] text-primary">Findings explorer</p><h3 className="text-2xl font-semibold tracking-tight">Every finding, with receipts</h3></div>
        <div className="relative w-full max-w-xs"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input className="rounded-full pl-9 bg-card" placeholder="Search findings…" value={q} onChange={e => setQ(e.target.value)} /></div>
      </div>

      <Tabs value={sev} onValueChange={v => setSev(v as "all" | Sev)} className="mt-5">
        <TabsList className="flex-wrap rounded-full bg-card border border-border p-1 h-auto">
          {tabs.map(t => <TabsTrigger key={t.v} value={t.v} className="rounded-full">{t.label}</TabsTrigger>)}
        </TabsList>
      </Tabs>

      <p className="my-4 font-mono text-xs text-muted-foreground">{list.length} of {FINDINGS.length} shown{q ? ` · "${q}"` : ""}</p>

      {/* numbered editorial wall */}
      <div className="grid gap-px overflow-hidden rounded-2xl border border-border/70 bg-border/70 md:grid-cols-2">
        {list.length ? list.map(f => (
          <article key={f.id} className="group relative grid gap-3 bg-card p-5 transition-colors hover:bg-muted/30 sm:grid-cols-[1fr_auto]">
              <div className="min-w-0">
                {/* header row — confirmed tag stays inside, never collides with numeral */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-primary px-1.5 py-0.5 font-mono text-xs font-bold text-primary-foreground">{f.id}</span>
                  <Badge variant="outline" className={`text-[12px] uppercase ${f.sev === "critical" ? "border-primary/40 text-primary" : f.sev === "high" ? "border-amber-500/40 text-amber-400" : "border-border text-muted-foreground"}`}>{f.sev}</Badge>
                  <span className="font-mono text-[12px] uppercase tracking-wider text-muted-foreground">{f.area}</span>
                  {f.confirmed && <Badge variant="outline" className="border-emerald-500/40 text-[12px] uppercase text-emerald-400"><Check className="size-3" /> confirmed</Badge>}
                </div>
                <h4 className="mt-2.5 text-[15px] font-semibold leading-snug">{f.title}</h4>
                <pre className="mt-2 overflow-x-auto rounded-lg border border-border/60 bg-muted/40 p-2.5 font-mono text-[10.5px] leading-relaxed whitespace-pre-wrap break-words text-muted-foreground">{f.ev}</pre>
                <p className="mt-2 text-[13px] text-muted-foreground"><span className="font-medium text-foreground">Impact:</span> {f.impact}</p>
                {f.note && <p className="mt-1 text-xs italic text-muted-foreground">Note: {f.note}</p>}
                <p className="mt-2 text-[13px] text-emerald-400"><span className="font-medium">Fix →</span> {f.fix}</p>
              </div>
              {/* giant index numeral — own column on the right, never overlaps tags */}
              <span className="pointer-events-none hidden select-none self-start font-mono text-4xl font-bold leading-none text-border transition-transform group-hover:scale-110 sm:block">{f.id.replace("C","").padStart(2,"0")}</span>
            </article>
        )) : <div className="col-span-full bg-card p-10 text-center text-sm text-muted-foreground">No findings match. Clear the search or filter.</div>}
      </div>
    </div>
  )
}

/* ================= JWT ================= */
function JwtDemo() {
  const [tok, setTok] = useState(""); const [out, setOut] = useState("// payload appears here")
  function decode() {
    try { const t = tok.trim(); if (!t) throw new Error("Paste a token first."); const parts = t.split("."); if (parts.length < 2) throw new Error("Not a JWT.")
      let header = {}; try { header = JSON.parse(b64urlDecode(parts[0])) } catch { header = { error: "could not decode header" } }
      const payload = JSON.parse(b64urlDecode(parts[1]))
      setOut(JSON.stringify({ header, payload, signature: parts[2] ? "(present, NOT verified)" : "(absent)", note: "JWTs are signed, not encrypted. The payload is readable by anyone holding the token. Signature not checked." }, null, 2))
    } catch (e) { setOut("// " + (e as Error).message) }
  }
  function sample() { const header = b64urlEncode({ alg:"HS256", typ:"JWT" }); const payload = b64urlEncode({ user:{ email:"qa-audit@example.com", bvn:"00000000000", password:"Fintrage2024!", role:"applicant", idCard:{ public_id:"documents/…", url:"https://res.cloudinary.com/fintrage/…png" } }, activationCode:"8968", iat:1795811113, exp:1795811413 }); setTok(`${header}.${payload}.c2lnbmF0dXJl`); setOut("// Sample loaded. Click Decode. Note the plaintext password + code.") }
  return (
    <Card className="border-border/70 bg-card">
      <CardHeader><CardTitle className="text-base">JWT decoder — see C19 yourself</CardTitle><CardDescription>Paste any JWT (or load our sample). We read the payload with <code className="font-mono text-xs">atob</code>. No key, no verification.</CardDescription></CardHeader>
      <CardContent className="space-y-3">
        <div><Label className="text-xs">JSON Web Token</Label><Textarea className="mt-1.5 rounded-xl bg-muted/40 font-mono text-xs" spellCheck={false} value={tok} onChange={e => setTok(e.target.value)} placeholder="eyJhbGciOiJIUzI1NiJ9.eyJ1c2VyIjoi…" /></div>
        <div className="flex flex-wrap gap-2"><Button size="sm" className="rounded-full" onClick={decode}>Decode payload</Button><Button size="sm" variant="outline" className="rounded-full" onClick={sample}>Load sample</Button><Button size="sm" variant="ghost" className="rounded-full" onClick={() => { setTok(""); setOut("// payload appears here") }}>Clear</Button></div>
        <pre className="max-h-72 overflow-auto rounded-xl bg-[oklch(0.12_0.02_268)] p-3 font-mono text-[12px] leading-relaxed text-[oklch(0.85_0.02_268)] whitespace-pre-wrap break-words">{out}</pre>
      </CardContent>
    </Card>
  )
}

/* ================= brute sim ================= */
function BruteSim() {
  const [run, setRun] = useState(false); const [v, setV] = useState(0); const [p, setP] = useState(0); const [pBlocked, setPBlocked] = useState(0)
  const TOTAL = 500, STEP = 20, FREE = 5; const ref = useRef<number | null>(null)
  useEffect(() => () => { if (ref.current) clearInterval(ref.current) }, [])
  function start() { reset(); setRun(true); let i = 0
    ref.current = window.setInterval(() => { for (let k=0;k<STEP && i<TOTAL;k++,i++) {} setV(Math.min(i,TOTAL)); setP(Math.min(FREE,i)); setPBlocked(Math.max(0,i-FREE)); if (i>=TOTAL){ if(ref.current) clearInterval(ref.current); setRun(false); setV(TOTAL); setP(FREE); setPBlocked(TOTAL-FREE) } }, 24) }
  function reset() { if (ref.current) clearInterval(ref.current); setRun(false); setV(0); setP(0); setPBlocked(0) }
  return (
    <Card className="border-border/70 bg-card">
      <CardHeader><CardTitle className="text-base">Brute-force simulator — C12</CardTitle><CardDescription>Same 500 guesses, two backends. One counts nothing. The other slows, then locks.</CardDescription></CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2"><Button size="sm" className="rounded-full" onClick={start} disabled={run}>Run 500 attempts</Button><Button size="sm" variant="outline" className="rounded-full" onClick={reset}>Reset</Button></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-border/70 bg-muted/30 p-5"><p className="mb-2 font-mono text-xs uppercase tracking-wider text-muted-foreground">No rate limiting</p><p className="text-4xl font-semibold tracking-tight text-primary">{v}</p><p className="text-xs text-muted-foreground">attempts processed</p><Progress value={v/TOTAL*100} className="mt-3 h-2" /><p className="mt-2 font-mono text-xs text-primary">{TOTAL-v} blocked</p></div>
          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-5"><p className="mb-2 font-mono text-xs uppercase tracking-wider text-muted-foreground">Rate-limited + lockout</p><p className="text-4xl font-semibold tracking-tight text-emerald-400">{p}</p><p className="text-xs text-muted-foreground">attempts processed</p><Progress value={p/TOTAL*100} className="mt-3 h-2" /><p className="mt-2 font-mono text-xs text-emerald-400">{pBlocked} blocked</p></div>
        </div>
      </CardContent>
    </Card>
  )
}

/* ================= checklist ================= */
function Checklist() {
  const [checked, setChecked] = useState<Record<number, boolean>>(() => { try { return JSON.parse(localStorage.getItem("cs_checklist2") || "{}") } catch { return {} } })
  useEffect(() => { localStorage.setItem("cs_checklist2", JSON.stringify(checked)) }, [checked])
  function exportMd() { const md = "# ClearScope Secure Baseline Checklist\n\n" + CHECKLIST.map((t,i) => `- [${checked[i]?"x":" "}] ${t}`).join("\n") + "\n"; const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([md],{type:"text/markdown"})); a.download="secure-baseline-checklist.md"; a.click() }
  const done = CHECKLIST.filter((_,i) => checked[i]).length
  return (
    <div {...reveal}>
      <p className="mb-1 font-mono text-[12px] uppercase tracking-[0.18em] text-primary">Secure baseline checklist</p>
      <h3 className="text-2xl font-semibold tracking-tight">What "done" looks like</h3>
      <p className="mt-1 mb-4 text-sm text-muted-foreground">Tick as you go. Saved in your browser. <span className="font-mono text-primary">{done}/{CHECKLIST.length}</span> complete.</p>
      <Progress value={done/CHECKLIST.length*100} className="mb-5 h-2" />
      <div className="grid gap-2 sm:grid-cols-2">
        {CHECKLIST.map((t,i) => (
          <label key={i} className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-sm transition-all hover-lift ${checked[i] ? "border-emerald-500/30 bg-emerald-500/5 text-emerald-300" : "border-border/70 bg-card hover:bg-muted/40"}`}>
            <Checkbox checked={!!checked[i]} onCheckedChange={v => setChecked(c => ({...c, [i]: !!v}))} className="mt-0.5" /><span>{t}</span>
          </label>
        ))}
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        <Tooltip><TooltipTrigger asChild><Button size="sm" className="rounded-full" onClick={exportMd}><Download className="size-4" /> Export checklist (Markdown)</Button></TooltipTrigger><TooltipContent>Download a Markdown checklist for your PR</TooltipContent></Tooltip>
        <Button size="sm" variant="outline" className="rounded-full" onClick={() => setChecked({})}>Reset</Button>
      </div>
    </div>
  )
}

/* ================= contact ================= */
function ContactForm() {
  const [status, setStatus] = useState("")
  function submit(e: React.FormEvent<HTMLFormElement>) { e.preventDefault(); const f = new FormData(e.currentTarget); const name=String(f.get("name")||"").trim(); const email=String(f.get("email")||"").trim(); if(!name||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){ setStatus("Add a name and a valid email."); return } setStatus(`Thanks, ${name}. Brief noted (demo form — no backend). We'd reply to ${email}.`); e.currentTarget.reset() }
  return (
    <form onSubmit={submit} className="space-y-3">
      <div><Label className="text-xs">Name</Label><Input name="name" required placeholder="Jane Founder" className="mt-1.5 rounded-xl bg-muted/40" /></div>
      <div><Label className="text-xs">Company</Label><Input name="company" placeholder="Your company" className="mt-1.5 rounded-xl bg-muted/40" /></div>
      <div><Label className="text-xs">Email</Label><Input type="email" name="email" required placeholder="you@company.com" className="mt-1.5 rounded-xl bg-muted/40" /></div>
      <div><Label className="text-xs">What should we test?</Label><Textarea name="scope" rows={3} placeholder="Web app / API / auth / clickjacking…" className="mt-1.5 rounded-xl bg-muted/40" /></div>
      <Button type="submit" className="w-full rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/20 hover:opacity-90"><ArrowUpRight className="size-4" /> Send brief</Button>
      <p className="min-h-[1.2em] text-xs text-emerald-400" aria-live="polite">{status}</p>
      <p className="flex items-center gap-1.5 text-[12px] text-muted-foreground"><ShieldCheck className="size-3.5" /> Authorization required. We test only what you own.</p>
    </form>
  )
}

/* ================= left "line-stack" sidebar nav ================= */
function SideNav() {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState("top")

  useEffect(() => {
    const secs = NAV.map(([id]) => document.getElementById(id)).filter(Boolean) as HTMLElement[]
    const onScroll = () => {
      const y = window.scrollY + 160
      let cur = "top"
      secs.forEach(s => { if (s.offsetTop <= y) cur = s.id })
      setActive(cur)
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return (
    <>
      {/* mobile toggle — not a top navbar */}
      <button type="button" aria-label="Toggle navigation" aria-expanded={open}
        onClick={() => setOpen(o => !o)}
        className="fixed left-3 top-3 z-50 flex h-10 w-10 flex-col items-center justify-center gap-1.5 rounded-lg border border-border bg-card shadow-lg lg:hidden">
        <span className={`block h-0.5 w-5 bg-foreground transition ${open ? "translate-y-1.5 rotate-45" : ""}`} />
        <span className={`block h-0.5 w-5 bg-foreground transition ${open ? "opacity-0" : ""}`} />
        <span className={`block h-0.5 w-5 bg-foreground transition ${open ? "-translate-y-1.5 -rotate-45" : ""}`} />
      </button>

      {open && <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setOpen(false)} />}

      <aside className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-border/70 bg-[oklch(0.12_0.02_268)] transition-transform duration-300 ease-[cubic-bezier(.2,.8,.2,1)] ${open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
        {/* brand */}
        <a href="#top" onClick={() => { setOpen(false); setActive("top") }}
          className="flex items-center gap-3 border-b border-border/70 px-5 py-5 hover:opacity-90 transition-opacity">
          <span className="grid size-9 place-items-center rounded-[10px] bg-primary text-primary-foreground font-mono text-xs font-bold anim-pulse-glow">CS</span>
          <span className="font-mono text-sm font-bold tracking-tight leading-tight">
            CLEARSCOPE<span className="block text-[12px] font-normal text-muted-foreground"> / security</span>
          </span>
        </a>

        {/* line-stack nav */}
        <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Primary">
          <p className="mb-2 px-3 font-mono text-[12px] uppercase tracking-[0.2em] text-muted-foreground">Navigate</p>
          <ul className="flex flex-col border-t border-border/60">
            {NAV.map(([id, label], i) => {
              const isActive = active === id
              return (
                <li key={id} className="border-b border-border/60">
                  <a href={`#${id}`}
                    onClick={() => { setOpen(false); setActive(id) }}
                    aria-current={isActive ? "true" : undefined}
                    className={`group relative flex items-center gap-3 px-3 py-3.5 text-[12px] font-semibold uppercase tracking-[0.14em] transition-colors hover:bg-muted/30 ${isActive ? "bg-muted/20 text-primary" : "text-muted-foreground hover:text-foreground"}`}>
                    {/* left accent line */}
                    <span className={`absolute left-0 top-0 h-full w-[3px] transition-all duration-300 ${isActive ? "bg-primary opacity-100" : "bg-primary opacity-0 group-hover:opacity-60"}`} />
                    {/* connecting line */}
                    <span className={`block h-px transition-all duration-300 ${isActive ? "w-7 bg-primary" : "w-5 bg-border group-hover:w-7 group-hover:bg-primary"}`} />
                    <span>{label}</span>
                    <span className="ml-auto font-mono text-[12px] tabular-nums text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>
                  </a>
                </li>
              )
            })}
          </ul>
        </nav>

        {/* foot */}
        <div className="border-t border-border/70 p-4">
          <Button className="w-full rounded-lg" asChild>
            <a href="#contact" onClick={() => setOpen(false)}>Scope engagement <ChevronRight className="size-4" /></a>
          </Button>
          <p className="mt-3 flex items-center gap-1.5 font-mono text-[12px] text-muted-foreground"><ShieldCheck className="size-3.5" /> Authorized testing only</p>
        </div>
      </aside>
    </>
  )
}

