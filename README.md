# AUREL — Creative Technology Studio Landing Page

An art-directed, responsive landing page for **AUREL**, a creative technology studio combining digital experiences, thoughtful design, and modern web engineering—transformed from the Task 01 SkillCraft Technology foundation.

**Tagline:** *Digital experiences, thoughtfully crafted.*
--
## Live Demo

[Visit AUREL](https://sct-wd-1.padmanabanm002.workers.dev)

--
## Design System

- **Colours**
  - Warm Ivory (`#F3EFE5`) — primary editorial canvas
  - Forest Green (`#183C35`) — structural accent, display contrast, and Services band
  - Terracotta (`#D47B50` / `#9F4F2B` for small-text contrast) — kinetic highlights and hairline accents
  - Stone (`#C8BFAE`) — borders, dividers, and secondary framing
  - Charcoal (`#252724`) — primary body ink and footer ground
- **Typography**
  - **DM Serif Display** for editorial headings, quotes, and brand mark
  - **DM Sans** for body copy, navigation, and interactive controls

## Studio Sections & Features

- **Fixed Scroll-Reactive Header**: Remains pinned at the top of the viewport (`position: fixed`), tightens spacing and deepens contrast on scroll (`.is-scrolled`), includes Terracotta underline hover states, and tracks active sections via scrollspy.
- **Content-Driven Responsive Navigation**: Single semantic `<nav>` measured with `ResizeObserver` to switch automatically between an inline desktop bar (`.is-wide`) and a mobile popover menu (`popover="auto"` with fallback).
- **Hero & Practice Index**: Asymmetric editorial spread introducing AUREL alongside an interactive WAI-ARIA Practice Index (`Experiences`, `Identity`, `Engineering`).
- **Studio Philosophy (`#studio`)**: Editorial manifesto and studio ledger (`Zurich & Remote`, `Design, Identity & Web`, `Four Commissions / Year`).
- **Capabilities (`#services`)**: Full-bleed Forest Green editorial band detailing `Digital Experiences`, `Brand Identity`, and `Creative Development`.
- **Selected Work (`#work`)**: Three fictional creative commissions (*Kanso Architectural Monograph*, *Vespera Botanicals*, *Solstice Sound Lab*) with custom SVG visuals and native `<dialog>` case notes.
- **Creative Approach (`#approach`)**: Interactive 3-phase process explorer (`Frame & Distill`, `Direct & Prototype`, `Refine & Engineer`).
- **Client Perspectives (`#testimonials`)**: Illustrative editorial quotes from fictional studio commissions.
- **Commission Inquiry (`#contact`)**: Accessible inquiry form with post-interaction validation (`:user-invalid`), `aria-invalid` / `aria-describedby` error linking, polite live-region announcements, and exclusive `<details name="aurel-faq">` disclosures.

## Technologies Used

- **HTML5**: Semantic landmarks, native `<dialog>`, `<details>`, and Popover API (`popover="auto"`).
- **CSS3**: Cascade layers (`@layer`), design tokens, logical properties, CSS Grid & Flexbox, CSS Anchor Positioning with fallbacks, `:user-invalid`, and `prefers-reduced-motion` support.
- **Vanilla JavaScript**: `ResizeObserver`, `IntersectionObserver`, WAI-ARIA tab keyboard navigation, and accessible form validation.

## How to Run

1. Open the project directory in your terminal.
2. Start any static HTTP server:

```bash
python -m http.server 8080
```

3. Visit `http://localhost:8080` in a modern browser.
