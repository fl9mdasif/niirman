# Niirman Homepage: Progress

Tracks the homepage work against [agent.md](agent.md). Update this file when a step is done.

**Status key:** `[ ]` not started · `[~]` in progress · `[x]` done · `[!]` blocked

**Last updated:** 2026-12-02 (`packages/shared` dissolved into the two apps)

---

## Decisions (2026-12-01)

| Topic | Decision |
|---|---|
| Repo structure | Move to a pnpm monorepo first (`apps/web`, `apps/api`, `packages/shared`) and run `git init`. |
| Hero visuals | Leave unchanged. Only the CTA connects to Cal.com. |
| Hero villa text | Keep it for now. Changing it to Niirman content is a separate task later (Phase 3) and needs your approval first. |
| Hero i18n | The hero stays English only. Only the new sections are bilingual. |
| **URL and language** | **Differs from agent.md §2.** The address is always `niirman.com`, with no `/en` or `/bn`. The language comes from an EN / বাং switch in the header and is kept in the `NEXT_LOCALE` cookie; a first visit opens in English. Trade-off the client accepted: search engines only see the English page. |
| **Animation** | **Differs from agent.md §2.** GSAP, not Framer Motion, since the hero already uses it and it avoids a second animation library. Medium intensity: scroll reveals of 400–600 ms, staggered cards, a small lift and amber glow on hover, counting numbers. Nothing moves when `prefers-reduced-motion` is set. |
| Design method | Follow the `ui-ux-pro-max` skill. Its search script needs Python, which is not installed here, so its CSV data and `references/` are read directly instead. |
| Design references | Now in `docs/design/ref-1-solstice.jpg` (Solstice) and `docs/design/ref-2-luxe-haven.jpg` (Luxe Haven). They are JPGs, not the PNGs agent.md mentions. |
| Large files | The 4K source renders (`assets/source/`, 295 MB) stay out of git; keep a backup elsewhere. The web frames (`apps/web/public/frames`, 170 MB) are in git. |
| Git workflow | Remote is `github.com/fl9mdasif/niirman` on `main`. After each sub-phase: test, commit, push. After each phase: full test, update this file, then push. |
| **Shared code (2026-12-02)** | **Supersedes the Repo structure row above.** `packages/shared` is gone. The Zod schemas and types live in each app as identical copies (`apps/web/lib/schemas`, `apps/api/src/schemas`); `pnpm test` runs `scripts/check-schemas.mjs`, which fails if the two copies differ. Change both together. |
| **Language (2026-12-02)** | **Supersedes the Hero i18n and URL and language rows.** The site is English only: no switch, no `/en` or `/bn`, no `messages/`. |

---

## File structure (current)

```
niirman/
├── agent.md, progress.md
├── package.json, pnpm-workspace.yaml, pnpm-lock.yaml
├── .env.example                 ← web and api variables
├── scripts/check-schemas.mjs    ← fails if the two schema copies differ
├── docs/design/                 ← reference images
├── assets/source/               ← 4K renders (gitignored)
└── apps/
    ├── web/                     ← Next.js 16 (hero lives in components/ and lib/)
    │   ├── app/                 ← pages: /, /products, /projects, /about, /contact, /admin
    │   ├── components/home/     ← homepage sections
    │   ├── components/ui/       ← ProductCard, ProjectCard, BuyNowModal, ...
    │   ├── components/admin/    ← admin dashboard building blocks
    │   ├── content/             ← typed copy (services, process, stats, company)
    │   └── lib/schemas/         ← Zod schemas and types (twin of api/src/schemas)
    └── api/                     ← Express 5 + Prisma: /products, /projects, /leads, /admin/*, /health
        └── src/schemas/         ← Zod schemas and types (twin of web/lib/schemas)
```

**Commands** (run from the root):

| Command | What it does |
|---|---|
| `pnpm install` | Install everything |
| `pnpm dev` | Web on `localhost:3000` |
| `pnpm dev:api` | API on `localhost:4000` |
| `pnpm -w build` | Type-check api, build web |
| `pnpm -w test` | Check the two schema copies match, then run the web (vitest) and api tests |
| `pnpm -w lint` | Lint |
| `pnpm --filter web frames` | Rebuild the web frames from `assets/source` |

## Starting state (checked 2026-12-01, before Phase 0)

- One Next.js 16.4 app in `web/` with React 19.3, Tailwind 4 and GSAP. It used **npm**, not pnpm, and had **no git repository**.
- The hero (`ScrollHero`, `HeroScene`, `HeroIntro`, `BookingCard`, `Header`, `ChapterOverlay`, `ProgressRail`, `StaticTour`) is a scroll-driven villa tour: 715 frames, 7 chapters.
- The "Niirman" wordmark position was adjusted on 2026-11-29. It now sits right of the villa and lines up with the roof on large screens.
- `web/app/page.tsx` only has placeholder sections ("Book a private viewing", Reviews, The Host) and a one-line footer.
- Libraries not installed yet: next-intl, Framer Motion, React Hook Form, Zod, lucide-react, Cal.com embed and Turnstile.
- Tailwind 4 has **no `tailwind.config`**. Colour tokens live in `@theme` in `web/app/globals.css`.

### Existing colour tokens (`globals.css`)

| Token | Value | Role from the references |
|---|---|---|
| `ink` | `#0f1c1f` | Darkest surface (background) |
| `shade` | `#0a1417` | Deeper shade, scrims |
| `amber` | `#e8a33d` | Primary accent (the references' gold) |
| `cream` | `#f2ede3` | Body text |
| `cream-bright` | `#fffdf8` | Hover on light buttons |
| `glass` | `rgb(20 34 38 / 0.78)` | Glass cards |
| `grade` | `#1d5a66` | Colour grade over the footage |

Font: **Hanken Grotesk**, a sans-serif. agent.md wants a serif for headings, and that needs your approval (see the open questions).

---

## Phase 0: Repo setup ✅ (2026-12-01)

- [x] 0a. `git init`, root `.gitignore` and `.gitattributes`, first commit and push (`d8142e8`)
- [x] 0b. `asstes/` → `assets/source/`, reference images → `docs/design/`, frame script path updated (`a08eee4`)
- [x] 0c. `web/` → `apps/web`, pnpm workspace; hero checked in the browser (`382af2f`)
- [x] 0d. `packages/shared` (Product, Project, `orderLeadSchema` + 13 tests), `apps/api` skeleton, `.env.example` (`c63be68`)
- [x] 0e. Full check on a fresh clone from GitHub: install, test (13/13), build (shared, api, web) and lint all pass

**Known gaps, by design for now:**
- `POST /leads` only validates and logs. It does not check Turnstile or store the lead yet; the response says `stored: false`.
- The API runs with `tsx` (there is no compiled `dist/` yet), and `build` only type-checks.
- The API data is clearly marked placeholder: one product and one project.
- pnpm skipped esbuild's install script (`pnpm approve-builds`). tsx and vitest work without it.

## Phase 1: Shared pieces ✅ (2026-12-01)

- [x] 1a `21c6fed`: next-intl via `next/root-params`, both languages statically prerendered; Playfair Display for headings, Hind Siliguri for Bangla, new `font-display` / `font-body` tokens
- [x] 1b `f9da010`: `lib/catalog.ts` + `lib/api.ts` (cached 5 minutes with `use cache` and `cacheLife`), placeholder mocks, vitest in web
- [x] 1c `cde1344`: `SectionHeading` and the card skeletons
- [x] 1d `57d7ba0`: one URL for every language, EN / বাং switch in the header
- [x] 1e `ae0247c`: `useCalBooking` hook; the hero card opens the Cal popup
- [x] 1f: fresh clone from GitHub, install, 20 tests, build and lint all pass

**Known gaps, by design for now:**
- The Cal popup needs `NEXT_PUBLIC_CAL_LINK`. Until it is set the card says booking is not connected.
- The language switch reloads the page rather than navigating on the client; a client-side switch swaps the root layout and React then fights GSAP over the hero nodes.
- No new colour token was needed yet.
- [ ] `lib/api.ts`: `getFeaturedProducts()` and `getFeaturedProjects()`, returning mock data from `mocks/*.ts`
- [ ] `SectionHeading`: centred title with thin accent lines and a dot on each side
- [ ] `useCalBooking()` hook and the Cal.com popup themed with `amber`
- [ ] Connect the hero CTA to Cal.com, the only change allowed in the hero
- [ ] Skeleton cards, plus hiding a section when its list is empty or the request fails

## Phase 2: Homepage sections ✅ (2026-12-01)

| # | Section | Component | Status | Commit |
|---|---|---|---|---|
| 0 | Hero | `ScrollHero` | [x] | untouched; the CTA opens the Cal popup |
| 1 | Trust strip | `TrustStrip` | [x] | `837f998` |
| 2 | Materials Market | `MarketHighlight` + `ProductCard` | [x] | `c3d57d6` |
| 2a | Buy Now modal | `BuyNowModal` | [x] | `c3d57d6` |
| 3 | Our Services | `ServicesGrid` | [x] | `509d900` |
| 4 | Featured Projects | `FeaturedProjects` + `ProjectCard` | [x] | `509d900` |
| 5 | Our Process | `Process` | [x] | `46522db` |
| 6 | Stats | `Stats` | [x] | `46522db` |
| 7 | Book a Consultation | `ConsultationBand` | [x] | `079f39b` |
| 8 | Testimonials | `Testimonials` | [x] | `079f39b` |
| 9 | Final CTA | `FinalCta` | [x] | `079f39b` |
| 10 | Footer | `Footer` | [x] | `079f39b` |
| — | Header nav | `Header` | [x] | `0878676`: the villa links pointed at sections that no longer exist |
| — | Contrast and tap targets | — | [x] | `fc1a892` |

**How the sections are built**
- `Reveal` wraps each section: a GSAP fade-up of 24px over 500 ms, with an 80 ms stagger for lists. It does nothing when `prefers-reduced-motion` is set.
- Cards lift 4px with an amber glow on hover, and their images scale 1.05, both `motion-safe` only.
- Lists with four or more items scroll sideways with snapping on phones instead of using a carousel library.
- `content/*.ts` holds the data (services, process, stats, testimonials, company); `messages/*.json` holds every UI string.
- Icons come from `lucide-react`; forms use `react-hook-form` with the shared Zod schema.

**Known gaps, by design for now:**
- Every product, project, figure, quote and contact detail is a placeholder, marked as such in `content/` and `mocks/`.
- "View details", "Explore the Market" and "View all projects" link back to the same section, because the market, service and project pages do not exist yet.
- The Buy Now modal needs `NEXT_PUBLIC_API_URL`; the API validates and logs the lead but does not store it.
- React Compiler reports one warning: it skips memoising `BuyNowModal` because react-hook-form returns functions. Behaviour is unaffected.

## Phase 3: Hero content ✅ (2026-12-01)

Approved by the client, who also chose how to describe the pictures.

- [x] `1cf189a`: headline "Designed here. Built **to last.**", with the services and the city underneath
- [x] `1cf189a`: the seven scroll chapters now describe the build — Site, Structure, Light, Layout, Services, Finish, Handover
- [x] `1cf189a`: the booking card is a consultation card (name, phone, what they want to build) that prefills the Cal popup
- [x] `0878676`: header nav (done in Phase 2)
- [x] `5599e05`: the alt text says the picture is a visualization

**How the pictures are described.** They are a 3D visualization, not a finished Niirman project. The line under the headline and the alt text both say so, so nobody is led to think the house is work the company has completed. Replace the frames with real project photography when it exists; that means re-running `pnpm --filter web frames` over 715 new renders.

**Untouched, as promised:** every `id`, `from` and `still` frame in `lib/chapters.ts`, and all of `ScrollHero`, `HeroScene`, `frame-store.ts` and `portrait-hero.ts`. Only label, title, accent and body strings changed, so the animation and picture timing are exactly as they were.

**By decision, the hero stays English only.** On the Bangla page the hero text is still English while everything below it is Bangla.

## Phase 4: Quality checks (agent.md §8–10) — partly done

### Checked and fixed
- [x] **Contrast.** Worked out for every text colour on its background. The faintest, the footer placeholder note, was 3.45:1 and is now 5.44:1 (`fc1a892`). Everything else is 5.59:1 or better.
- [x] **Tap targets.** Every button and link is at least 44px tall. Footer links were 36px (`fc1a892`).
- [x] **Markup accessibility.** No duplicate ids. No button or link without an accessible name. Every image has alt text. Landmarks (header, nav, main, footer) all present. `html lang` follows the chosen language.
- [x] **Build and tests.** `pnpm -w build`, `pnpm -w test` (20 tests) and `pnpm -w lint` pass from a fresh clone of GitHub. No TypeScript errors.
- [x] **SEO basics** (`63664ab`): robots.txt, sitemap.xml, `metadataBase`, a canonical URL, Open Graph and Twitter cards. Titles and descriptions come from the message files, so they follow the language.
- [x] **Two responsive defects found and fixed** (`fb84373`, `63664ab`): product cards did not fill their column, and the trust strip left an empty cell in its last row at medium widths.
- [x] **First load.** 296 KB of gzipped JavaScript across all chunks. The Cal.com embed is now fetched on demand rather than shipped to everyone.

### Still to do — needs a browser
The browser tooling was withdrawn during Phase 2, so none of the following has been seen running. **Someone should open the site and check these before launch.**

- [ ] Breakpoints 360, 390, 768, 1024, 1280 and 1440, in both languages. The later sections were only ever checked through the build and the HTML.
- [ ] `/bn`: no text overflow in cards, chips or buttons. Bangla is often longer than English, and no Bangla layout has been seen rendered.
- [ ] Lighthouse mobile: Performance 85+, Accessibility 95+, SEO 95+.
- [ ] No console errors in the browser.
- [ ] Desktop and mobile screenshots for EN and BN, for the pull request.
- [ ] That the quotes really do drift right to left, and hold still on hover, on focus and from the pause button.

### Worth doing, not done
- ~~The hero stills are JPEG~~ — done (`df9de88`): hero and all 611 tour frames are now WebP, ~170 MB → ~70 MB.
- **Heading order.** Seven chapter `h2`s sit before the hero `h1` in the HTML. In practice only one heading is visible at a time, and hidden ones are kept out of the accessibility tree, so this is probably not a real fault — but Lighthouse should confirm it, since fixing it would mean reordering elements inside the hero.

## Database: connected (2026-12-02)

- Neon Postgres is live (`823ac1b`): `apps/api` has a real `DATABASE_URL`/`DIRECT_URL` (gitignored, in `apps/api/.env`), tables pushed, one placeholder product and project seeded.
- `GET /products` and `/projects` now read from the database (falls back to the in-code mocks only when `DATABASE_URL` is unset, e.g. a fresh clone with no database set up yet).
- **This is where real data goes in.** Nobody should hand-edit `mocks/` or `data/placeholders.ts` for real content any more — the admin dashboard (next section) is being built so the client can add real products, projects and see leads themselves.
- Known rough edge: `neon env pull`/`deploy` write to `.env.local`, but Prisma CLI only reads `.env` — the two must be kept in sync by hand if the connection string ever rotates.

## Admin dashboard (2026-12-02, Products/Projects/Leads done)

`/admin` — login, Overview, full CRUD for Products and Projects, delete for Leads (never create/edit — leads only ever come from the public Buy-Now form).

**Architecture:** apps/web owns the visitor-facing login and the JWT cookie (`lib/admin-auth.ts`, httpOnly, 7 days). Its own server then calls apps/api's protected `/admin/*` routes with a shared secret header (`ADMIN_API_SECRET`, in both apps' env files, never sent to the browser) — apps/web and apps/api are different origins, so a cookie set by one is invisible to the other; this is why the split exists, not a style choice.

**Env vars needed** (`.env.example` has the placeholders): `apps/web/.env.local` — `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `JWT_SECRET`, `ADMIN_API_SECRET`. `apps/api/.env` — the same `ADMIN_API_SECRET`. All four already have values on this machine; a fresh clone needs its own.

**A real bug found and fixed before anything shipped (`919d86f`):** the first version checked the session only inside the dashboard's own layout (`redirect()` after reading `cookies()`). Cache Components prerendered a static shell around that check, and a request with no cookie at all got served the real Overview page — live product/project counts, no redirect, confirmed with curl. The fix moves the check into `proxy.ts` (Next 16 middleware, Node.js runtime by default), which runs before any rendering or caching, so it can't be bypassed that way. Re-verified after the fix: every `/admin/*` request without a valid cookie now gets a 307 to `/admin/login`, with or without Cache Components in the picture. **The lesson: a Server Component's own `redirect()`/`cookies()` check is not a reliable gate under Cache Components — proxy/middleware is.**

**A second real bug found while testing this round (`9821ce0`):** the public "Buy Now" form's `POST /leads` has returned 500 ever since the database went live (`823ac1b`) — the insert passed Zod's `type` and honeypot `website` fields straight through, which Prisma rejects since the table has no such columns. Nobody had re-tested `/leads` itself after that commit; only `/products` and `/projects` were. Fixed by picking exactly the table's columns before the insert.

**Still to do:** change the admin password away from the `123456` placeholder before anything goes live. The Cal.com key shared in chat should be rotated before launch.

## Open questions / blockers

1. ~~Heading font~~ — settled: Playfair Display.
2. **Business facts (placeholders until you supply them):** product prices and brands, project list and photos, stats numbers, testimonials, the expert's name, photo and phone, the address and email, and social links.
3. **Cal.com:** the consultation event is connected to the public popup and the Leads dashboard now reads its bookings. Configure `NEXT_PUBLIC_CAL_LINK` and `CAL_API_KEY` in deployment. The Turnstile site key is still needed.
4. ~~API~~ — done: `apps/api` is live with a real Postgres database (see above).
5. **Script tagline:** should FinalCta use a script font? It needs client approval; otherwise it uses italic serif.

## Log

| Date | Change |
|---|---|
| 2026-11-29 | Moved the hero wordmark "Niirman" right of the villa and lowered it on large screens so it lines up with the roof. |
| 2026-12-01 | Read agent.md, recorded the current state and created this file. |
| 2026-12-01 | Phase 0 done: git and GitHub, pnpm monorepo (`apps/web`, `apps/api`, `packages/shared`), shared schemas with tests, API skeleton. |
| 2026-12-01 | Phase 1 done: both languages on one URL with a header switch, fonts, data layer, SectionHeading and skeletons, Cal.com hook. |
| 2026-12-01 | Phase 2 done: every homepage section from agent.md §5, in both languages. |
| 2026-12-01 | Phase 3 done: hero copy is Niirman’s own, the pictures are named as a visualization, and the card books a consultation. |
| 2026-12-01 | Phase 4: contrast, tap targets, markup accessibility, SEO files and two responsive fixes. Browser checks still outstanding. |
| 2026-12-01 | Hero wordmark becomes a brand lockup (tagline, house mark, subtitle), a headline rule and a mouse scroll hint. All tour frames and the hero move to WebP. |
| 2026-12-02 | Neon Postgres connected; `apps/api` reads/writes real data, with the in-code mocks as a fallback only. |
| 2026-12-02 | Admin dashboard: login, Overview, full CRUD for Products and Projects, delete for Leads. Found and fixed two real bugs: an auth-bypass (Cache Components prerendered around the dashboard layout's own redirect check -> moved the gate into proxy.ts) and a crash in the public Buy-Now form (POST /leads 500 since the database went live, an unfiltered field Prisma rejected). |
| 2026-12-02 | Dissolved `packages/shared`: schemas moved into `apps/web/lib/schemas` and `apps/api/src/schemas` (identical copies, guarded by `scripts/check-schemas.mjs`), the workspace now has only `apps/*`, and agent.md and this file were brought in line with the code (English only, GSAP, no mocks, no shared package). |


### Isolated production browser check (2026-12-01)

- Built and served with NEXT_DIST_DIR=.next-prod on port 3001, separate from the dev server on port 3000.
- Lighthouse EN desktop: Performance 100, Accessibility 97, SEO 100; LCP 0.3 s.
- Lighthouse EN mobile: Performance 64, Accessibility 96, SEO 100; LCP 20.7 s.
- Lighthouse BN mobile: Performance 65, Accessibility 96, SEO 100; LCP 25.4 s.
- At widths 360, 390, 768, 1024, 1280 and 1440 in both languages, the document fits the viewport and there are no browser console errors or failed requests.
- EN and BN desktop and mobile opening-viewport screenshots are saved in apps/web/artifacts/.
- Mobile Performance 85+ remains unmet; the hero image is the LCP element. Investigate its late mobile render before launch.
