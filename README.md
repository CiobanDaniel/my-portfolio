# Dev Portfolio

A high-performance, edge-optimized professional portfolio built to demonstrate modern CI/CD workflows and secure communication systems.

## The Stack

- **Frontend:** Next.js (App Router, Server Components)
- **Styling:** Tailwind CSS v4 & Framer Motion
- **Backend:** Next.js Server Actions (Edge Runtime)
- **Data:** GitHub REST API (profile & repos)
- **Email:** Brevo API via server-side fetching
- **Deployment:** Cloudflare Workers / Pages via OpenNext (`@opennextjs/cloudflare`)

## Project Structure

The Git repository root contains the app under `portfolio/`:

```text
my-portfolio/
├── README.md
├── LICENSE
├── .gitignore
└── portfolio/                    # Next.js app (run npm commands here)
    ├── src/
    │   ├── app/
    │   │   ├── actions.ts        # Contact form — Brevo (Server Action)
    │   │   ├── layout.tsx        # Fonts, metadata, theme cookie
    │   │   ├── page.tsx          # Server page — fetches GitHub data
    │   │   ├── PortfolioUI.tsx   # Client UI & animations
    │   │   └── global.css        # Design tokens & theme variables
    │   └── lib/
    │       └── github.ts         # GitHub profile & repo fetching
    ├── public/                   # Static assets (icon, headers)
    ├── wrangler.jsonc            # Cloudflare Worker configuration
    ├── open-next.config.ts       # OpenNext ↔ Cloudflare adapter
    ├── next.config.ts
    ├── package.json
    └── .dev.vars                 # (gitignored) Local secrets for Wrangler
```

## Getting Started

### Clone & install

```bash
git clone https://github.com/CiobanDaniel/my-portfolio.git
cd my-portfolio/portfolio
npm install
```

### Environment setup

Create `portfolio/.dev.vars` (never commit this file):

```env
BREVO_API_KEY=your_api_key_here
BREVO_SENDER_EMAIL=verified_sender@yourdomain.com
BREVO_TO_EMAIL=your_inbox@yourdomain.com
BREVO_SENDER_NAME=Portfolio Bot

# Optional — raises GitHub API rate limits for local dev
GITHUB_TOKEN=your_github_pat_here
```

For production, set the same variables as **Cloudflare secrets** (or Worker environment variables) in the dashboard or via `wrangler secret put`.

### Run development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Build & deploy (Cloudflare)

```bash
npm run build:cf    # OpenNext production build
npm run preview     # Local preview on Workers runtime
npm run deploy      # Deploy to Cloudflare
```

## Security notes

- `.env*`, `.dev.vars`, and other secret files are listed in `.gitignore`.
- API keys and tokens are only read at runtime on the server — not stored in the repository.
- `wrangler.jsonc` is safe to commit; sensitive values belong in `.dev.vars` or Cloudflare secrets.
