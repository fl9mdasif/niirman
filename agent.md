# AGENTS.md: Niirman Homepage

Instructions for the coding agent building the Niirman homepage (niirman.com). Read this whole file before writing code.

## 1. Project context

Niirman is a real estate and construction company in Bangladesh (Chuadanga). It offers:

- Architectural design and 3D visualization
- Structural design
- Construction supervision (on-site measurement, structure checks, cement and roof casting oversight)
- Interior design
- Electrical and plumbing design
- A building materials market: rod, cement, sand, bricks, tiles, aggregate. Sales are offline. "Buy Now" collects a lead, there is no online payment.

Primary goals of the homepage, in order:
1. Make the materials market stand out and collect order leads
2. Get consultation bookings (Cal.com)
3. Build trust through projects, services and numbers

## 2. Stack and conventions

- Monorepo: `apps/web` (Next.js App Router + TypeScript + Tailwind) and `apps/api` (Express + Prisma + TypeScript). There is no shared package: the Zod schemas and types live in each app (`apps/web/lib/schemas`, `apps/api/src/schemas`) as identical copies, and `pnpm test` runs `scripts/check-schemas.mjs` to catch any drift.
- Language: English only. There is no i18n library, no `/en` or `/bn` routes and no `messages/` files; copy lives in components and in typed files under `apps/web/content/`.
- Bangla font: Hind Siliguri (or Noto Sans Bengali), loaded with `next/font`
- Images: always `next/image`, with `sizes`, AVIF/WebP, lazy below the fold
- Motion: GSAP (the hero already uses it). Respect `prefers-reduced-motion` everywhere.
- Forms: React Hook Form + the Zod schemas in `apps/web/lib/schemas`
- Package manager: pnpm. Commands: `pnpm --filter web dev`, `pnpm -w build`, `pnpm -w test`
- TypeScript strict. No `any`. No new dependency without a clear reason.

## 3. The hero is DONE. Do not change it.

The hero section already exists. Do not restyle, refactor or move it. Only one change is allowed: wire its CTA "Reserve the quiet, on the water's edge" to the Cal.com popup (section 7.7).

## 4. Design references

Two reference images are attached in this workspace (save them as `docs/design/ref-1-solstice.png` and `docs/design/ref-2-luxe-haven.png`):

- **ref-1 (Solstice Interiors):** dark luxury, warm gold accents, elegant serif headings, glass-like service cards with thin gold borders and glowing bottom line, image-led project cards with title and subtitle over a dark gradient, stats row with line icons, script tagline at the end.
- **ref-2 (Luxe Haven):** deep green-black luxury, large serif display heading with a gold second line, glass search panel, stats strip, featured property cards (badge, favorite icon, price, location, beds / baths / sqft row), carousel arrows and dots, expert profile card with "Schedule a Private Tour", map with price pins, trusted-by logo row.

**What to take from the references:** layout rhythm, section structure, typography style (serif display + clean sans body), card anatomy, glass panels, thin gold dividers with dot ornaments, generous spacing, warm "lights on at dusk" photography mood, subtle glow on hover.

**What NOT to take:** their exact colors and brand names. Our colors come from the existing hero.

### Color rule (important)

1. First read the hero's styles and `tailwind.config` and list the existing color tokens.
2. Map the reference roles onto our tokens:
   - reference dark background → our darkest surface token
   - reference gold accent → our primary accent token
   - reference card glass → our surface token at low opacity + `backdrop-blur`
   - reference body text → our text tokens
3. Do not introduce a new brand color. If a role has no matching token, add a token derived from an existing one (tint or shade) in `tailwind.config` and note it in the PR.

### Typography

- Display / section headings: an elegant serif (use the hero's heading font if it is serif; otherwise propose Playfair Display or Cormorant Garamond and ask before adding)
- Body and UI: the hero's sans font
- Bangla: Hind Siliguri for all `/bn` text, including headings
- Section heading pattern from ref-1: centered title with thin accent lines and a small dot on each side

## 5. Homepage section order

Build in this order, top to bottom. Each section is its own component in `apps/web/components/home/`.

| # | Section | Component | Reference |
|---|---|---|---|
| 0 | Hero (exists) | `Hero` | n/a |
| 1 | Trust strip | `TrustStrip` | ref-2 stats strip style |
| 2 | Materials Market highlight | `MarketHighlight` | ref-2 featured homes cards |
| 3 | Our Services | `ServicesGrid` | ref-1 service cards |
| 4 | Featured Projects | `FeaturedProjects` | ref-1 project cards + ref-2 carousel |
| 5 | Our Process | `Process` | ref-1 card style |
| 6 | Stats | `Stats` | ref-1 stats row |
| 7 | Book a Consultation | `ConsultationBand` | ref-2 expert card |
| 8 | Testimonials | `Testimonials` | ref-2 card style |
| 9 | Final CTA | `FinalCta` | ref-1 "Start Your Journey" |
| 10 | Footer | `Footer` | existing or ref-2 bottom |

## 6. Section specs

### 6.1 TrustStrip
- 5 items: Premium Quality, Expert Design Team, On-Time Delivery, Competitive Price, Dedicated Support
- Glass panel, line icons (lucide-react), thin vertical dividers between items
- Mobile: horizontal scroll with snap, or 2 + 3 grid

### 6.2 MarketHighlight (most important section after the hero)
- Heading: "Building Materials Market" + short line "Quality materials at the best price, delivered to your site"
- Category chips row: Cement, Rod, Bricks, Tiles, Sand & Aggregate, Others. Clicking a chip filters the cards below (client side) and links to `/[locale]/market/[category]`
- 4 featured product cards from `GET /products?featured=true` (use typed mock data behind the same interface until the API exists)
- "Explore the Market" button → `/[locale]/market`
- Must be visually the strongest section on the page (larger cards, accent glow, slightly lighter surface panel behind it)

**ProductCard anatomy** (based on ref-2 property card):
- Image (4:3) with badge top-left (`Featured`, `In Stock`, `Limited`) and brand logo or name top-right
- Name, brand, grade/spec line (example: "500W TMT Rod, 10mm")
- Price row: "৳ 1,250 / bag" style, or "Price on request" if price is null
- Meta row with small icons: unit, minimum order, delivery area
- Two actions: "View details" (link) and "Buy Now" (accent button, opens BuyNowModal)
- Hover: image zoom 1.05, border glow in accent color, lift 4px

### 6.3 BuyNowModal
- Opens from any ProductCard or product page, prefilled with product name and unit
- Fields: full name, phone (BD format, required), WhatsApp number (optional, "same as phone" checkbox), district, delivery address, quantity + unit, preferred delivery date, note
- Hidden honeypot field + Cloudflare Turnstile
- Validation with the Zod `orderLeadSchema` (`apps/web/lib/schemas`; the API validates with its own identical copy)
- `POST {API_URL}/leads` with `type: "order"`
- States: idle, submitting (button spinner, fields disabled), success (check icon + "We will call you shortly"), error (inline message, keep the data)
- Accessible: focus trap, Esc closes, returns focus to the trigger button, full-screen sheet on mobile

### 6.4 ServicesGrid
- 6 cards: Architectural Design, 3D Visualization, Structural Design, Construction Supervision, Interior Design, Electrical & Plumbing
- ref-1 card style: dark glass, thin accent border, line icon, title, one-line subtitle, small glowing line with dot at the bottom
- Each card links to `/[locale]/services/[slug]`
- Data from `apps/web/content/services.ts` (typed, with `en` and `bn` fields)

### 6.5 FeaturedProjects
- Header row: title left, "View all projects" link right (ref-2)
- 3 to 6 project cards from `GET /projects?featured=true` (mock first)
- Desktop: 3-column grid, or carousel with arrows and dots if more than 3. Mobile: swipe carousel with snap

**ProjectCard anatomy** (mix of ref-1 and ref-2):
- Tall image (4:5 or 3:4) with dark bottom gradient
- Status badge top-left: Completed / Ongoing / Upcoming
- Bottom overlay: project name (serif), location with pin icon
- Facts row: land size (katha), floors, type (Residential, Commercial, Religious, Interior)
- Hover: image zoom, gradient deepens, "View project →" slides up
- Whole card is a link to `/[locale]/projects/[slug]`

### 6.6 Process
- 4 steps: Design → Plan → Build → Supervise
- Each step: number, icon, title, two-line description
- Thin connecting line between steps on desktop; vertical timeline on mobile
- Supervision step must mention on-site measurement, structure checks and casting oversight

### 6.7 Stats
- 3 or 4 items, example: Projects Completed, Years Experience, Happy Clients, Districts Served (real numbers from client, placeholders in `content/stats.ts`)
- Count-up animation once when 50% visible; static numbers when reduced motion is on
- Bangla locale must show Bangla digits (০১২৩...) via `Intl.NumberFormat('bn-BD')`

### 6.8 ConsultationBand
- Left: ref-2 style expert card (photo, name, role, rating, phone, email) and button "Schedule a Meeting"
- Right: short text "Reserve the quiet, on the water's edge" style headline + three bullets (what happens in the meeting)
- Button opens the Cal.com popup (section 7.7)

### 6.9 Testimonials
- 3 cards (carousel on mobile): quote, client name, project type, star rating
- Data in `content/testimonials.ts`

### 6.10 FinalCta
- Centered serif headline, one line of copy, accent button "Start Your Project" → `/[locale]/contact`, secondary "Call us" with `tel:` link
- Optional script tagline under it like ref-1 ("Design Beyond Limits"), in a script font only if the client approves; otherwise italic serif

### 6.11 Footer
- Logo, short about line, quick links, services links, contact (Chuadanga address, phone, email), social icons, language switcher, copyright

## 7. Behavior and integration

7.1 Data: `apps/web/lib/api.ts` has typed functions such as `getFeaturedProducts()` and `getFeaturedProjects()`. They read the API through `apps/web/lib/catalog.ts` (cached 5 minutes with `use cache`) and validate the answer with the schemas in `apps/web/lib/schemas`. There are no mock files any more; when the API is down the section hides itself (7.5).

7.2 Rendering: homepage is a Server Component with ISR (`revalidate = 300`). Interactive parts (chips filter, carousel, modal, count-up) are small Client Components.

7.3 Env: `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_CAL_LINK`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`. Never commit real values.

7.4 Loading: skeleton cards matching the card shape for any client-fetched list.

7.5 Empty / error: if featured lists are empty or the API fails, hide that section gracefully (never show a broken grid).

7.6 Analytics hooks: add `data-cta="buy-now"`, `data-cta="book-meeting"` attributes on key buttons.

7.7 Cal.com: use `@calcom/embed-react`, popup mode, themed with our accent color. One shared `useCalBooking()` hook used by the hero CTA and ConsultationBand.

## 8. Responsive, accessibility, performance

- Breakpoints tested: 360, 390, 768, 1024, 1280, 1440
- Contrast: body text on dark surfaces at least 4.5:1. Gold text only for headings or large text.
- All interactive elements keyboard reachable with a visible focus ring in the accent color
- Every image has meaningful `alt` (from content, in both languages)
- Lighthouse mobile targets on the homepage: Performance 85+, Accessibility 95+, SEO 95+
- Do not ship heavy background videos below the hero

## 9. Bangla checks

For every section, switch to `/bn` and confirm:
- No text overflow in cards, chips or buttons
- Bangla font is applied (not a fallback)
- Numbers and prices use Bangla digits where shown to users

## 10. Definition of done (homepage)

- [ ] All sections in section 5 built in order, hero untouched except the CTA wiring
- [ ] Colors only from existing tokens (or derived tokens added to `tailwind.config` and noted)
- [ ] ProductCard and ProjectCard match the anatomy above and look premium at every breakpoint
- [ ] BuyNowModal submits a valid lead and handles all four states
- [ ] Cal.com popup opens from hero and ConsultationBand
- [ ] `/en` and `/bn` both complete, no hardcoded strings
- [ ] `pnpm -w build` passes, no TypeScript errors, no console errors
- [ ] Lighthouse targets met
- [ ] Screenshots of desktop and mobile for both languages attached to the PR

## 11. Working rules for the agent

- Work one section at a time. After each section: run the dev server, check desktop and mobile, then commit with a clear message (example: `feat(home): add MarketHighlight with product cards`).
- If something in this file conflicts with the existing hero code, the hero wins. Ask before changing shared tokens.
- If a requirement is unclear, ask instead of guessing. Do not invent business facts (prices, stats, addresses, testimonials); use clearly marked placeholders.