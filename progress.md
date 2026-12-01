# Niirman Homepage: Progress

Tracks the homepage work against [agent.md](agent.md). Update this file when a step is done.

**Status key:** `[ ]` not started · `[~]` in progress · `[x]` done · `[!]` blocked

**Last updated:** 2026-12-01

---

## Decisions (2026-12-01)

| Topic | Decision |
|---|---|
| Repo structure | Move to a pnpm monorepo first (`apps/web`, `apps/api`, `packages/shared`) and run `git init`. |
| Hero visuals | Leave unchanged. Only the CTA connects to Cal.com. |
| Hero villa text | Keep it for now. Changing it to Niirman content is a separate task later (Phase 3) and needs your approval first. |
| Hero i18n | The hero stays English only. Only the new sections get `/en` and `/bn`. |
| Design references | `asstes/design/hero2.jpg` is **ref-1 Solstice**. `asstes/design/hero1.jpg` is **ref-2 Luxe Haven**. Copy both to `docs/design/` with the names agent.md uses. |

---

## Current state (checked 2026-12-01)

- One Next.js 16.4 app in `web/` with React 19.3, Tailwind 4 and GSAP. It uses **npm**, not pnpm, and has **no git repository**.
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

## Phase 0: Setup

- [ ] `git init`, add a root `.gitignore` and make the first commit of the current state
- [ ] Move `web/` to `apps/web`, switch to pnpm and add `pnpm-workspace.yaml`
- [ ] Create `packages/shared` (Zod schemas and types: `orderLeadSchema`, Product, Project)
- [ ] Create the `apps/api` skeleton (Express + TypeScript): `/products`, `/projects`, `/leads`
- [ ] Confirm `pnpm --filter web dev`, `pnpm -w build` and `pnpm -w test` all work
- [ ] Copy the reference images to `docs/design/ref-1-solstice.png` and `docs/design/ref-2-luxe-haven.png`
- [ ] Add `.env.example` with `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_CAL_LINK` and `NEXT_PUBLIC_TURNSTILE_SITE_KEY`
- [ ] Set up next-intl: `/en` and `/bn` routes, `messages/en.json` and `bn.json`, and the Hind Siliguri font
- [ ] Install the libraries: Framer Motion, React Hook Form, Zod, lucide-react, `@calcom/embed-react`
- [ ] Add colour tokens derived from the existing ones, if needed (for example a lighter surface panel)

## Phase 1: Shared pieces

- [ ] `lib/api.ts`: `getFeaturedProducts()` and `getFeaturedProjects()`, returning mock data from `mocks/*.ts`
- [ ] `SectionHeading`: centred title with thin accent lines and a dot on each side
- [ ] `useCalBooking()` hook and the Cal.com popup themed with `amber`
- [ ] Connect the hero CTA to Cal.com, the only change allowed in the hero
- [ ] Skeleton cards, plus hiding a section when its list is empty or the request fails

## Phase 2: Homepage sections

| # | Section | Component | Status | Notes |
|---|---|---|---|---|
| 0 | Hero | `Hero` (`ScrollHero`) | [x] | Done. Only the CTA connection is left (Phase 1). |
| 1 | Trust strip | `TrustStrip` | [ ] | 5 items, glass panel, dividers |
| 2 | Materials Market | `MarketHighlight` + `ProductCard` | [ ] | **Highest priority after the hero.** Category chips filter the cards. |
| 2a | Buy Now modal | `BuyNowModal` | [ ] | Zod validation, Turnstile, honeypot field, 4 states, focus trap |
| 3 | Our Services | `ServicesGrid` | [ ] | 6 cards, `content/services.ts` |
| 4 | Featured Projects | `FeaturedProjects` + `ProjectCard` | [ ] | Carousel when there are more than 3 |
| 5 | Our Process | `Process` | [ ] | Design → Plan → Build → Supervise |
| 6 | Stats | `Stats` | [ ] | Count-up, Bangla digits on `/bn` |
| 7 | Book a Consultation | `ConsultationBand` | [ ] | Expert card and a Cal.com button |
| 8 | Testimonials | `Testimonials` | [ ] | 3 cards, `content/testimonials.ts` |
| 9 | Final CTA | `FinalCta` | [ ] | "Start Your Project" and a call button |
| 10 | Footer | `Footer` | [ ] | Chuadanga address, language switcher |

For each section: build it, check desktop and mobile, check `/bn`, then commit.

## Phase 3: Hero content (after your approval)

- [ ] Change the villa text to Niirman content: "Book a private viewing", the check-in/check-out form, the nav items (Spaces, Amenities, Reviews, The Host) and the chapter copy
- [ ] Decide whether the booking card becomes the Cal.com CTA

## Phase 4: Quality checks (agent.md §8–10)

- [ ] Breakpoints 360, 390, 768, 1024, 1280 and 1440
- [ ] Contrast of at least 4.5:1, a visible focus ring, keyboard access, `alt` text on images
- [ ] `/bn`: no text overflow, the Bangla font loads, Bangla digits show
- [ ] Lighthouse mobile: Performance 85+, Accessibility 95+, SEO 95+
- [ ] `pnpm -w build` passes, with no TypeScript errors and no console errors
- [ ] Desktop and mobile screenshots for EN and BN

---

## Open questions / blockers

1. **Heading font:** The hero uses Hanken Grotesk, a sans-serif. Should headings use **Playfair Display** or **Cormorant Garamond**? agent.md requires your approval before adding one.
2. **Business facts (placeholders until you supply them):** product prices and brands, project list and photos, stats numbers, testimonials, the expert's name, photo and phone, the address and email, and social links.
3. **Cal.com:** the real `CAL_LINK`, and the Turnstile site key.
4. **API:** when will the real API be ready? Until then the site uses mock data.
5. **Script tagline:** should FinalCta use a script font? It needs client approval; otherwise it uses italic serif.

## Log

| Date | Change |
|---|---|
| 2026-11-29 | Moved the hero wordmark "Niirman" right of the villa and lowered it on large screens so it lines up with the roof. |
| 2026-12-01 | Read agent.md, recorded the current state and created this file. |
