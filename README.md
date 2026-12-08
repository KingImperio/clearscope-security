# ClearScope Security

Evidence-first red-team research showcase, including the **Fintrage engagement** case study.

> We broke it. We'll show you exactly how.

Most security write-ups tell you there's a problem. This project shows the request, the response, and the screenshot: a full case study of 22 findings, the live proofs behind the interesting ones, and a fix order sorted by risk reduction per hour.

## What's in here

- **The showcase site** (`src/`) - a single-page React app covering capabilities, methodology, the Fintrage case study, the legal-exposure picture, remediation order, and ethics.
  - Interactive proofs: a JWT decoder (C19) and a brute-force simulator (C12).
  - Severity charts and a searchable findings explorer driven by `src/data.ts`.
- **The evidence** (`public/`)
  - `audit.html` - the full 22-finding report.
  - `demo/` - the clickjacking PoC, the account-takeover chain, and the probe scripts used during testing.
- **Design & ethics** - see [`DESIGN-ETHICS.md`](./DESIGN-ETHICS.md).

All data shown is clearly-labelled test data. No third-party customer records are included.

## Stack

React 19 · TypeScript · Vite · Tailwind CSS 4 · shadcn/ui · Recharts.

## Getting started

This project uses **pnpm**.

```bash
pnpm install
pnpm dev
```

The app hardcodes evidence links under `/clearscope-security/...` (matching the GitHub Pages path). To have those resolve locally, run with the same base path:

```bash
BASE_PATH=/clearscope-security/ pnpm dev
# → http://localhost:5173/clearscope-security/
```

### Scripts

| Command | What it does |
| --- | --- |
| `pnpm dev` | Start the Vite dev server |
| `pnpm build` | Type-check and build to `dist/` |
| `pnpm preview` | Preview the production build |
| `pnpm lint` | Run Oxlint |

`BASE_PATH` sets the deploy sub-path (defaults to `/`).

## Deployment

Pushing to `main` deploys to GitHub Pages via `.github/workflows/deploy-pages.yml`, building with `BASE_PATH=/<repo-name>/`.

## A note on scope

The findings are a **point-in-time audit** of an authorized target using a QA account we controlled. Severity reflects what was actually confirmed - if something wasn't exploitable, the report says so and why. Nothing here is legal advice; Nigerian counsel should be consulted on regulatory questions.
