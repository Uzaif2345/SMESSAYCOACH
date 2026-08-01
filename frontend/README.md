# SMEssayCoach — Frontend

Owner: Muskan Faisal
Stack: Next.js 14 (App Router) + TypeScript + Tailwind CSS

Fully working, tested end-to-end against the real backend and database.
Pages: Home, Login, Register, Prompt Library, Submit (essay/précis), Feedback Report, Progress Dashboard.

## Getting Started

1. **Make sure the backend is running first** (see `../backend/README` or root `README.md`).
   By default the frontend expects it at `http://localhost:4000`.

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up your environment file:**
   ```bash
   cp .env.local.example .env.local
   ```
   The default (`http://localhost:4000`) works out of the box for local dev — only
   change `NEXT_PUBLIC_API_URL` if your backend runs somewhere else.

4. **Run the dev server:**
   ```bash
   npm run dev
   ```

5. Open **http://localhost:3000** in your browser.

## Try the full flow

1. Go to `/register` and create an account
2. To create prompts, you first need admin access — promote your test user via the
   database directly:
   ```sql
   UPDATE users SET role = 'admin' WHERE email = 'your@email.com';
   ```
3. Log back in (role is baked into the JWT, so you need a fresh token), then use
   `POST /api/prompts` via the backend's `/docs` page to add a prompt (there's no
   admin UI screen for this yet — see "Not Built Yet" below)
4. Go to `/prompts` in the frontend, click a prompt, write an attempt, submit it
5. You'll land on the Feedback Report page showing scores + examiner notes
6. Check `/progress` to see score trends across submissions

## Design System

The whole UI follows a "graded exam script" visual theme:
- **ink** (deep navy) — nav bar, dark sections
- **paper** (warm off-white) — main background, card surfaces
- **redpen** (deep red) — accents, scores, CTAs, the examiner's-pen motif
- **forest** (muted green) — positive/high scores
- Fonts: Source Serif 4 (display/headings), Inter (body), IBM Plex Mono (scores/numbers)

All tokens live in `tailwind.config.ts` — change them there, not inline, to keep
the theme consistent.

## Folder Structure

```
app/
├── page.tsx                    # Home / landing page
├── login/page.tsx
├── register/page.tsx
├── prompts/page.tsx             # Prompt Library
├── submit/[promptId]/page.tsx   # Write & submit an attempt
├── submissions/[id]/page.tsx    # Feedback Report (the signature page)
├── progress/page.tsx            # Score trends + weak areas
└── layout.tsx                   # Fonts, Nav, AuthProvider wrapper

components/
├── Nav.tsx
├── RequireAuth.tsx               # Redirects to /login if not authenticated
└── ScoreStamp.tsx                # The circular score badge

lib/
├── api.ts                        # Typed fetch wrapper for every backend endpoint
└── auth-context.tsx              # React context for the logged-in user
```

## Not Built Yet

- **Admin — Prompts** and **Admin — Rubric** pages (backend endpoints exist,
  no UI screens yet — use `/docs` on the backend in the meantime)
- **Profile** page (view/edit account info, subscription status)
- Practice Streak indicator
- Recommended Practice (next-prompt suggestion) surfaced in the UI

## Known Limitation

`lib/api.ts` stores the JWT in `localStorage`. This is fine for now, but if the
project later needs stronger XSS protection, consider moving to httpOnly cookies
set by the backend instead — that's a backend + frontend change together, not
just a frontend one.
