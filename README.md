# AGENTKEY

**Know which AI agent is acting, and exactly what it may do.**

AGENTKEY is a normal Web2 web app (no wallet, no blockchain, no token) that gives every AI agent an identity under **one owner sign-in**, lets the owner grant narrow permissions that expire, and gives any product a single API call to check whether an agent is allowed to act right now.

- Marketing site: how it works, which sites can use it (health tech, fintech, customer support, e-commerce, legal and HR, developer platforms), pricing and API documentation
- Dashboard (`/app`): sign up / sign in, register agents, issue and revoke permissions, read verification logs, copy your API key
- Verification API: `POST /api/v1/verify` returns `approved` or `rejected` with a reason, and fails closed
- Hosts for free on **Vercel** (static site + serverless function + Upstash Redis)
- Contact: **classicroykizzy@gmail.com** · WhatsApp **+255 614 303 771** (https://wa.me/255614303771)

---

## Table of contents

1. [What AGENTKEY does (plain language)](#what-agentkey-does-plain-language)
2. [Features](#features)
3. [How it works](#how-it-works)
4. [Product roadmap](#product-roadmap)
5. [Pricing](#pricing)
6. [API overview](#api-overview)
7. [Repository structure](#repository-structure)
8. [Run it locally](#run-it-locally)
9. [Environment variables](#environment-variables)
10. [Tests and checks](#tests-and-checks)
11. [Push the code to GitHub](#push-the-code-to-github)
12. [Deploy and host on Vercel](#deploy-and-host-on-vercel)
13. [Custom domain](#custom-domain)
14. [Troubleshooting](#troubleshooting)
15. [Security notes](#security-notes)
16. [Contact](#contact)
17. [License](#license)

---

## What AGENTKEY does (plain language)

Think of a building with a front desk and guards at every door.

- **You (the owner)** sign in once with email and password. That one account controls every agent you register.
- **Your AI agent** is like a visitor. AGENTKEY gives each agent an ID and a signed "badge" (called a proof) that names **one action**, **one resource**, an **expiry** and an optional **spending cap**.
- **The product** (a clinic app, a bank, a help desk, a storefront, or your own API) is the guard. Before it lets the agent act, it sends the badge to AGENTKEY and asks: *is this allowed right now?*
- AGENTKEY answers **approved** or **rejected** with a reason. If it cannot finish the check, the answer is **no** (fail closed).
- When you want the agent to stop, revoke the permission or pause/revoke the agent in the dashboard. The very next check says no.

There is no wallet and no cryptocurrency. It is a normal website with email/password accounts.

---

## Features

- **One owner account**: one sign-in owns and controls every agent; unique owner key per account
- **Scoped permissions**: one action + one resource + expiry (60 seconds to 1 year) + optional spending cap
- **Signed proofs**: HMAC-SHA256 proof bound to the permission, agent, action, resource, expiry, version, cap and owner key
- **Instant control**: revoke one permission, invalidate all permissions of an agent, pause an agent, or revoke it permanently
- **Replay protection**: every approved `requestId` can only be used once
- **Fail-closed verification**: every ambiguous error is a rejection
- **Verification logs**: the last 100 checks per account, with result and reason
- **Demo workspace**: one click creates a sandbox with 2 agents, 2 permissions and 2 logs so visitors can try it instantly
- **Contact form** with spam honeypot, plus email and WhatsApp links
- **SEO ready**: prerendered HTML per page, canonical URLs, sitemap, robots.txt, Open Graph / Twitter cards, JSON-LD
- **Clear onboarding and roadmap**: guided owner steps, explicit server-side integration guidance, and public product status
- **Design**: dark neomorphic + glass interface, accessible labels, keyboard focus states, reduced-motion support
- **Deployable on Vercel**: reproducible Node 22 build + static site + serverless API + required persistent Upstash Redis storage

---

## How it works

1. **Create your sign-in** — email and password create one owner account. The account receives an owner key and a verification API key.
2. **Register the agent** — give it a name and description. AGENTKEY returns an agent ID (`agt_…`).
3. **Issue a permission** — choose the agent, one action (e.g. `read_record`), one resource (e.g. `patient-chart`), an expiry and an optional spending cap (e.g. `$10`). The server signs a proof for exactly that permission.
4. **Hand the proof to the agent** — copy it from the dashboard. It is useless for a different action, resource or agent.
5. **Let a product check it** — the product sends `agentId`, `action`, `resource`, `requestId`, `proof` and its `x-api-key` to `POST /api/v1/verify`.
6. **Change your mind any time** — revoke, invalidate, pause or retire. The next verification reflects it immediately.

On every check AGENTKEY verifies:

1. The request has not been approved before (no replays)
2. The proof belongs to the agent being asked about
3. The signature matches the owner key on the account
4. The requested action and resource match the permission
5. The permission has not expired and the amount is within the cap
6. The agent is active and the permission was not revoked or superseded

More detail is on the website at `/how-it-works` and `/docs`.

## Product roadmap

The public roadmap is available at `/roadmap`. AGENTKEY's current focus is to make the first real integration reliable: core owner and agent controls are available now, developer onboarding and usage visibility are next, and team access and self-serve billing are exploratory rather than promised delivery dates.

AGENTKEY does not connect directly to an AI model. The agent carries a permission proof; the product that runs the agent keeps the verification API key on its server and calls `/api/v1/verify` before allowing the action.

---

## Pricing

| Plan | Price | Agents | Active permissions | Verification checks / month | Support |
| --- | --- | --- | --- | --- | --- |
| Free | $0 forever | 2 | 10 | 1,000 | Email |
| Starter | $10 / month | 10 | 100 | 25,000 | Priority email |
| Pro | $25 / month | 50 | 1,000 | 250,000 | WhatsApp priority |

Starter is about **half the price of ChatGPT Plus ($20/month)**.

> **Early access note:** the Free plan works immediately with no card. Paid plans are activated by hand — email classicroykizzy@gmail.com or WhatsApp +255 614 303 771 and we will switch your plan on and send an invoice. Card checkout is not connected to the site yet, and plan limits are applied by hand during early access.

---

## API overview

Base URL: your deployed site (for example `https://your-project.vercel.app`). Locally: `http://localhost:8788`.

### Verify an agent action

`POST /api/v1/verify` — headers: `content-type: application/json`, `x-api-key: ak_live_…`

```bash
curl -X POST https://your-project.vercel.app/api/v1/verify \
  -H "content-type: application/json" \
  -H "x-api-key: ak_live_your_verification_key" \
  -d '{
    "requestId": "req-2f9c1a77e0b34d5c",
    "agentId": "agt_your_agent_id",
    "action": "read_record",
    "resource": "patient-chart",
    "proof": "proof_copied_from_permissions_page"
  }'
```

Approved response (`200`):

```json
{ "approved": true, "reason": "Valid authorization", "agentId": "agt_…", "action": "read_record", "expiresAt": 1767225600 }
```

Rejected response (`403`):

```json
{ "approved": false, "reason": "Spending limit exceeded", "agentId": "agt_…", "action": "request_payment" }
```

**Only `200` + `approved: true` means yes.** Treat every other status, reason, timeout or parse failure as a rejection.

Status codes: `200` approved · `400` malformed request · `401` missing or invalid API key · `403` rejected (reason explains why) · `503` verification unavailable.

Rejection reasons: `Missing API key`, `Invalid API key`, `Malformed request`, `Invalid signature`, `Proof belongs to a different agent`, `Agent not registered`, `Agent revoked`, `Agent inactive`, `Permission not found`, `Proof does not match permission`, `Authorization revoked`, `Authorization version superseded`, `Action not permitted by policy`, `Resource not permitted by policy`, `Authorization expired`, `Spending limit exceeded`, `Replay detected: requestId already used`, `Verification unavailable`.

### Other endpoints

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| GET | `/health` | none | `{ "ok": true, "mode": "web2" }` |
| POST | `/api/v1/auth/signup` | none | `email`, `password` (min 8), optional `displayName` |
| POST | `/api/v1/auth/signin` | none | `email`, `password` |
| POST | `/api/v1/auth/demo` | none | Create throwaway demo workspace |
| POST | `/api/v1/auth/signout` | Bearer | End session |
| GET / PATCH | `/api/v1/me` | Bearer | Read account / change `displayName` |
| POST | `/api/v1/me/rotate-key` | Bearer | Replace verification API key |
| GET / POST | `/api/v1/agents` | Bearer | List / create agents |
| PATCH | `/api/v1/agents/:id` | Bearer | Update name, description, `status` (`active`/`inactive`) |
| POST | `/api/v1/agents/:id/invalidate` | Bearer | Supersede all permissions of the agent |
| POST | `/api/v1/agents/:id/revoke` | Bearer | Revoke the agent permanently |
| GET / POST | `/api/v1/permissions` | Bearer | List / issue permissions |
| POST | `/api/v1/permissions/:id/revoke` | Bearer | Revoke one permission |
| GET | `/api/v1/logs` | Bearer | Last 100 verification logs for the account |
| POST | `/api/v1/contact` | none | `name`, `email`, `message` |

Full request/response tables, examples and a TypeScript helper are on the website at **`/docs`**.

---

## Repository structure

```
agentkey/
├── api/
│   └── index.ts               # Vercel serverless function (wraps the Hono app)
├── backend/
│   ├── src/web2/
│   │   ├── app.ts             # Hono routes, auth, verification decision logic
│   │   ├── crypto.ts          # scrypt passwords, SHA-256 tokens, HMAC proofs
│   │   ├── store.ts           # Store interface: JSON file / Upstash Redis / env picker
│   │   ├── server.ts          # Local Node server on port 8788
│   │   ├── web2.test.ts       # API tests
│   │   └── store.test.ts      # Redis REST store tests
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── site/              # Marketing pages (Landing, HowItWorks, Pricing, Roadmap, Docs, FAQ, Contact, Privacy, Terms)
│   │   ├── pages/             # Dashboard pages inside /app (Overview, Agents, Permissions, Logs, Developer API, Settings)
│   │   ├── components/        # Layout, UI primitives, Brand, etc.
│   │   ├── seo/site.ts        # Site URL, contact email, per-page metadata, route table
│   │   ├── lib/               # API client, formatting, consent
│   │   └── styles/            # Tailwind layers, neomorphic + glass classes, tokens
│   ├── scripts/
│   │   ├── seo-files.ts       # Prebuild: writes robots.txt, sitemap.xml, _redirects
│   │   ├── postbuild.ts       # Postbuild: prerenders HTML per route + 404.html
│   │   └── check-site.ts      # Site audit (metadata, links, a11y basics, placeholders)
│   ├── public/                # Icons, manifest, _headers, generated robots/sitemap/_redirects
│   └── package.json
├── scripts/dev-web2.mjs       # Runs backend + frontend together for local dev
├── vercel.json                # Vercel build, output, rewrites and security headers
├── .github/workflows/ci.yml   # GitHub Actions: tests, typecheck, build, site audit
├── .env.example               # Documented environment variables
├── LICENSE                    # MIT
└── README.md
```

> Note: an optional `legacy/` folder (old blockchain-era code) is git-ignored and intentionally not pushed to GitHub.

---

## Run it locally

Requirements: **Node.js 22.x** and npm.

```bash
npm ci
npm run dev
```

- Website: http://localhost:5173
- API: http://localhost:8788 (the Vite dev server proxies `/api` and `/health` to it)

Open http://localhost:5173/app and press **Explore the demo workspace** to see the whole flow without creating an account.

Other useful scripts (run from the repo root):

| Command | What it does |
| --- | --- |
| `npm run dev` | Backend (8788) + frontend (5173) together |
| `npm run dev:backend` | Only the API server |
| `npm run dev:frontend` | Only the Vite site |
| `npm run build` | Production build of the site into `frontend/dist` (includes prerender) |
| `npm start` | Start the API server without watch mode |
| `npm test` | Backend tests + frontend unit tests |
| `npm run typecheck` | TypeScript check for backend and frontend |
| `npm run check:site` | Audit the built site (run after `npm run build`) |

Local data is saved as JSON in `backend/data/web2.json` (git-ignored). Delete that file to reset local accounts.

---

## Environment variables

Everything is documented in [`.env.example`](.env.example). Real secrets are never committed.

### Frontend (`frontend/.env` locally, Vercel Environment Variables in production — public, bundled into the browser)

| Variable | Example | Purpose |
| --- | --- | --- |
| `VITE_SITE_URL` | `https://your-project.vercel.app` | Live site address for canonical URLs, sitemap, robots and social cards. Locally `http://localhost:5173`. |
| `VITE_CONTACT_EMAIL` | `classicroykizzy@gmail.com` | Email shown on Contact, Privacy and Terms pages. |
| `VITE_API_URL` | *(leave empty)* | Only needed if the API lives on a different domain. Locally the Vite proxy handles it; on Vercel the site and API share one domain. |

### Backend (`backend/.env` locally, Vercel Environment Variables in production — secret)

| Variable | Example | Purpose |
| --- | --- | --- |
| `UPSTASH_REDIS_REST_URL` | `https://your-db.upstash.io` | **Required on Vercel** for data that lasts. Upstash Redis REST endpoint. |
| `UPSTASH_REDIS_REST_TOKEN` | `AX…` | **Required on Vercel.** Upstash Redis REST token. |
| `AGENTKEY_REDIS_KEY` | `agentkey:web2:db` | Optional Redis key name (default shown). |
| `AGENTKEY_DATA_FILE` | `./backend/data/web2.json` | Optional local JSON file path. Ignored on Vercel; production always requires Redis. |
| `PORT` | `8788` | Local API server port. |

On Vercel, both Upstash variables are required. If either is missing, the API refuses to start rather than storing user data in temporary serverless storage. The static website can still build, but signup, login and verification will not work until persistent storage is configured.

---

## Tests and checks

```bash
npm test            # 6 backend tests + 25 frontend tests
npm run typecheck   # backend + frontend
npm run build       # production build + prerender
npm run check:site  # 229 checks: metadata, canonicals, sitemap, internal links, labels, etc.
```

GitHub Actions runs the same steps on every push and pull request (`.github/workflows/ci.yml`).

---

## Push the code to GitHub

### Option A — using the GitHub website (no extra tools)

1. Go to https://github.com/new and create an empty repository named `agentkey` (public or private). **Do not** tick "Add a README" or "Add .gitignore" — this project already has them.
2. In this project folder, run:

```bash
git init -b main
git add .
git commit -m "Initial commit: AGENTKEY web app"
git remote add origin https://github.com/YOUR-GITHUB-USERNAME/agentkey.git
git push -u origin main
```

(If Git asks for a password, use a GitHub Personal Access Token as the password, or use GitHub Desktop / `gh auth login`.)

### Option B — using the GitHub CLI (`gh`)

```bash
gh auth login
git init -b main
git add .
git commit -m "Initial commit: AGENTKEY web app"
gh repo create agentkey --public --source=. --remote=origin --push
```

### What gets pushed

Only the Web2 app. `.gitignore` excludes `node_modules`, `dist`, `.env*` (except `.env.example`), `backend/data/`, `.vercel/`, `*.tsbuildinfo` and the untouched `legacy/` folder. Check with `git status` before committing; never commit a real `.env` file.

---

## Deploy and host on Vercel

Vercel hosts the **static site** (`frontend/dist`) and the **API** (`api/index.ts` as a serverless function) on the same domain, so the browser calls `/api/...` with no CORS setup. `vercel.json` already sets the build command, output directory, rewrites (`/api/*` and `/health` → the API function, `/app/*` → the dashboard) and security headers.

### Step 1 — Create the free Redis database (Upstash)

Vercel's serverless filesystem is temporary, so accounts, agents, permissions and logs need a small external store. Upstash Redis has a free tier that is enough to start.

1. Open the Vercel Dashboard → **Storage** (or **Marketplace**) → browse **Upstash** → **Redis** → create a database (choose a region near your users).
2. Connect it to this project (or copy the values from the Upstash console, **REST API** section):
   - `UPSTASH_REDIS_REST_URL`
   - `UPSTASH_REDIS_REST_TOKEN`

If you connect through the Vercel Marketplace integration, these are often added to the project automatically; confirm they exist under Project → Settings → Environment Variables.

### Step 2 — Import the GitHub repository

1. Push the code to GitHub first (see above).
2. Go to https://vercel.com/new → **Import Git Repository** → choose `agentkey`.
3. Framework preset should be detected as **Vite** (or "Other"). `vercel.json` already defines:
   - Install Command: `npm ci`
   - Build Command: `npm run build`
   - Output Directory: `frontend/dist`
4. Before pressing Deploy, open **Environment Variables** and add (for Production, Preview and Development):

| Name | Value |
| --- | --- |
| `VITE_SITE_URL` | `https://your-project.vercel.app` (your future Vercel URL or custom domain, no trailing slash) |
| `VITE_CONTACT_EMAIL` | `classicroykizzy@gmail.com` |
| `UPSTASH_REDIS_REST_URL` | from Step 1 |
| `UPSTASH_REDIS_REST_TOKEN` | from Step 1 |
| `AGENTKEY_REDIS_KEY` *(optional)* | `agentkey:web2:db` |

Do **not** set `VITE_API_URL` — leave it unset so the site calls the API on its own domain.

5. Press **Deploy**. The first build takes roughly 1–3 minutes.

### Step 3 — Verify the deployment

1. Open `https://your-project.vercel.app/health` → you should see `{"ok":true,"mode":"web2"}`. If you see a 404, the API function was not routed — check that `vercel.json` and `api/index.ts` are in the repo root.
2. Open `https://your-project.vercel.app/` — landing page with the new design.
3. Open `https://your-project.vercel.app/pricing` and `/docs`.
4. Open `https://your-project.vercel.app/app` → **Explore the demo workspace**. Create an agent, issue a permission, press **Try verification** (approved) and change the resource to see a rejection.
5. Create a real account, register an agent and issue a permission. Wait a minute, then sign in again: your data should still be there, which proves Redis is connected.
6. Check Vercel → Project → **Logs** for storage configuration errors. If the variables are missing or misspelled, the API reports that persistent storage is not configured instead of silently losing account data.

### Step 4 — Updating the site later

Every push to your default branch (`main`) redeploys automatically. For manual deploys you can run `npx vercel --prod` after `npx vercel login` (optional; GitHub integration is enough).

---

## Custom domain

1. Vercel → Project → **Settings → Domains** → add `your-domain.com` and follow the DNS instructions (A / CNAME records).
2. Update `VITE_SITE_URL` in Environment Variables to `https://your-domain.com`.
3. **Redeploy** (Deployments → ⋯ → Redeploy) so canonical URLs, sitemap.xml and robots.txt use the new address.
4. Optional: re-submit `https://your-domain.com/sitemap.xml` in Google Search Console.

---

## Troubleshooting

| Problem | Fix |
| --- | --- |
| `/api/...` returns 404 on Vercel | Make sure `api/index.ts` and `vercel.json` are committed at the repo root, and that the project was created from this repo (no Root Directory override). |
| Vercel build fails during install/build | Set the Vercel project Root Directory to the repository root, use Node.js 22.x, and keep the install/build/output settings from `vercel.json` (`npm ci`, `npm run build`, `frontend/dist`). |
| API says persistent storage is not configured | Add `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` to Vercel for Production, Preview and Development, then redeploy. The API no longer falls back to temporary storage. |
| Data disappears after a while on Vercel | Confirm Upstash is connected to the same deployment environment and that both Redis REST variables are present. |
| "Invalid API key" after clicking Rotate key | Keys rotate immediately. Copy the new key from the Developer API page or Settings. |
| Verification is rejected with "Authorization expired" | Issue a new permission — expiry was reached. |
| "Replay detected: requestId already used" | Send a new unique `requestId` for each attempt (e.g. `crypto.randomUUID()`). |
| "Sign in required." right after launch | Your session expired or was signed out. Sign in again. |
| Demo workspace missing | The 25 most recent demo workspaces are kept; older ones are pruned automatically. Just press Explore the demo workspace again. |
| `npm run dev` port already in use | Stop the other process on port 8788 or 5173, then run again. |
| Site audit fails on a new link | `npm run check:site` checks links and anchors. Make sure every link points to a real route in `frontend/src/seo/site.ts` or `/app/...`. |
| Blank page or old content after deploying | Hard refresh; if needed, Vercel → Deployments → Redeploy. `VITE_SITE_URL` is read at build time. |
| Node version error | Use Node 20+. Check with `node -v`. |

---

## Security notes

- Passwords are hashed with scrypt and compared in constant time.
- Session tokens are stored hashed (SHA-256); only the raw token is given to the browser.
- Permissions are signed with HMAC-SHA256 using a per-account signing secret that never leaves the server.
- Verification is fail-closed: malformed, expired, revoked, superseded, replayed, over-cap or unavailable checks are rejections.
- Verification API keys can be rotated at any time from Settings; the old key stops working immediately.
- The API body limit is 32 KB; the contact form has a honeypot field.
- **AGENTKEY has not been professionally security audited.** It is an early-access service. Do not store real patient data, real money or secrets in it without your own review.

---

## Contact

- Email: **classicroykizzy@gmail.com**
- WhatsApp: **+255 614 303 771** — https://wa.me/255614303771
- Contact form: `/contact` on the website

Questions, bug reports, plan upgrades and feedback are welcome.

---

## License

MIT — see [LICENSE](LICENSE).
