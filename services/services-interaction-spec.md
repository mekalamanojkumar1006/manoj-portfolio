# Services Section — Interactive Selector Spec

**For:** Claude Code implementation
**Register target:** minimal, editorial, black-and-white, Apple / Stripe / Linear. Restraint over effect-stacking.
**Golden rule:** every effect earns its place. When in doubt, cut it, don't add it.

---

## 0. Stack & starting point

- **Framework:** Next.js App Router, TypeScript, Tailwind CSS.
- **Motion:** Framer Motion for declarative/one-shot (entrance, reveal, layout, loader) + a single shared `requestAnimationFrame` loop (or Framer `useSpring` motion values) for all continuous pointer physics. These two systems never write the same property on the same node.
- **Component:** one client component tree (`"use client"`), no server-side motion.
- **Starting point (ASSUMED — confirm):** no existing code was provided, so build the section fresh from the reference screenshot, dropped into the existing project. Everything *outside* this section is a Do Not Touch zone.

---

## 1. Do Not Touch contract

Do not modify page layout, global spacing, type scale, color palette, or responsive behavior outside this section. Match the reference exactly for static layout:

- Handwritten eyebrow ("Services i offer"), top-left.
- Large bold headline, two lines ("Turning heads and / conquering hearts").
- Short paragraph under the headline.
- Four rows: number (left) · title (mid-left) · description (right).
- Preview image sits in the **horizontal center**, overlapping the active row.

All motion in this spec is **additive**. If a motion choice would require changing the static layout, stop and flag it.

---

## 2. Data model (single source of truth)

```ts
type RevealType = "pop" | "wipe" | "editorial" | "scan";

interface Service {
  id: string;
  index: number;          // 0-based
  number: string;         // "01"
  title: string;          // "Brand"
  description: string;    // replace placeholder copy
  media: {
    type: "image" | "video";
    src: string;          // placeholder now, swappable later
    poster?: string;      // for video
    alt: string;
  };
  reveal: RevealType;
  detail: {               // shown only when row is click-expanded
    points: string[];     // 2–3 bullets
    ctaLabel: string;     // "Start a project"
    ctaHref: string;      // CONFIRM destinations
  };
  // decorative signatures — OFF by default, see §9
  fx?: { particles?: boolean; streaks?: boolean; glow?: boolean; genDot?: boolean };
}
```

Reference copy repeats the same description on all four rows — that's placeholder. Real per-service copy and CTA hrefs are open items (§18).

---

## 3. Motion tokens (use these values, do not invent new ones)

**Easing**
- `ease-editorial` = `cubic-bezier(0.22, 1, 0.36, 1)` — wipes, entrance, row slide.
- `ease-soft` = `cubic-bezier(0.65, 0, 0.35, 1)` — cross-fades, editorial reveal.

**Springs (Framer Motion)**
- `springSettle` = `{ stiffness: 260, damping: 28, mass: 0.9 }` — default preview settle (near-zero overshoot).
- `springPop` = `{ stiffness: 420, damping: 16, mass: 0.9 }` — Brand only (visible bounce).
- `springLayout` = `{ stiffness: 300, damping: 34 }` — click-expand layout.
- `springCursor` = `{ stiffness: 500, damping: 40 }` — custom cursor + preview pointer-follow.

**Durations**
| Element | Value | Easing |
|---|---|---|
| Charcoal row slide (scaleX 0→1, origin left) | 420ms | ease-editorial |
| Text color swap (→ white) | 200ms | ease-soft |
| Title nudge (translateX 0→12px) | 380ms | ease-editorial |
| Description (opacity 0→1, translateY 8→0) | 320ms, 60ms delay | ease-soft |
| Bottom progress line (scaleX 0→1, origin left) | 500ms | ease-editorial |
| Preview reveal (clip-path) | 480–560ms per service | see §9 |
| Preview exit (scale 1→0.96, opacity 1→0) | 280ms | ease-soft |

**Pointer physics**
- Preview follow: lerp 0.10, clamp translate to **±12px**.
- Preview tilt: map cursor offset → **±6deg** rotateX/rotateY.
- Never subtle enough to look childish. If it reads like a toy, halve the ranges.

---

## 4. Preview DOM rig — enforces single-writer

Each layer owns exactly one animated property. Never merge these.

```
<div class="preview-viewport">      // anchor + z-index + perspective:1200px + pointer-events:none
  <m.div class="preview-tracker">    // owns translateX / translateY  (pointer follow, continuous)
    <m.div class="preview-tilt">     // owns rotateX / rotateY         (pointer tilt, continuous)
      <m.div class="preview-reveal"> // owns clip-path                 (one-shot reveal)
        <m.div class="preview-scale">// owns scale + rotateZ           (one-shot settle)
          <img|video />              // static box-shadow lives here
        </m.div>
      </m.div>
    </m.div>
  </m.div>
</div>
```

- Continuous layers (`tracker`, `tilt`) are driven by motion values from one RAF/`useSpring` source — **not** React state (per-frame `setState` causes re-render jank; store pointer state in `useRef`).
- One-shot layers (`reveal`, `scale`) are driven by Framer `animate`/`variants`.
- In-plane settle rotate (`rotateZ` on `scale`) and 3D tilt (`rotateX/Y` on `tilt`) are different axes on different layers → they coexist without fighting.
- Shadow is **static** box-shadow, never an animated filter.

---

## 5. Interaction FSM (this is the missing spine)

Three pieces of state, plus a reduced-motion gate:

```ts
activeIndex: number          // 0..3, default 0 — which row previews
expandedIndex: number | null // 0..3 | null, default null — click-expanded row
mode: "idle" | "showcase"    // default "idle"
```

**Guarded transitions**

| Trigger | Condition | Effect |
|---|---|---|
| Hover row N (fine pointer) | mode=idle, expandedIndex=null | `activeIndex = N` |
| Hover row N | mode=idle, expandedIndex≠null | **ignored** — expanded row stays the star (see §18 decision) |
| Pointer leaves section | — | **no change** — activeIndex is sticky (kills flicker) |
| Click row N | expandedIndex===N | collapse: `expandedIndex = null` |
| Click row N | expandedIndex≠N | `expandedIndex = N; activeIndex = N` |
| Dblclick headline | mode=idle | `mode=showcase; expandedIndex=null` → start cycle |
| Dblclick headline | mode=showcase | `mode=idle` → stop cycle |
| Showcase tick (1500ms) | mode=showcase | `activeIndex = (activeIndex+1) % 4` |
| Any row pointer/tap | mode=showcase | ignored except dblclick-headline exit |
| Tap row N (coarse pointer) | — | `activeIndex = N` + expand that row's description inline |

**Sticky-active is the anti-flicker mechanism.** activeIndex changes only on a *new* row enter; it is never cleared on mouseleave. Moving the cursor onto the floating preview (which belongs to the active row) therefore changes nothing.

---

## 6. Components

- `ServicesSection` — owns FSM state, refs, the shared pointer loop, renders atmosphere + rows + single `ServicePreview` + `CustomCursor`.
- `ServiceRow` — number/title/description, charcoal slide, progress line, click-expand detail area. Receives `isActive`, `isExpanded`.
- `ServicePreview` — the rig in §4. Receives `activeService`, reads pointer motion values. One instance, media swaps by `activeIndex`.
- `Loader` — §11, self-contained, unmounts after exit.
- `CustomCursor` — §13, mounted only under `(hover:hover) and (pointer:fine)`.
- Showcase = logic inside `ServicesSection` (an effect + interval), not a component.

---

## 7. Page entrance choreography (after loader, exact order)

1. Section container: opacity 0→1, scale 0.96→1, 520ms ease-editorial.
2. Eyebrow: fade in + tiny rotate wobble (−1.5deg→0), 400ms.
3. Headline **line by line** from below (translateY 24→0) with a light blur→sharp (use a masked reveal or `clip-path`, **not** animated `filter: blur` on the whole heading — clip a soft edge instead), 460ms each, 120ms stagger.
4. Paragraph: fade in, 300ms, after headline lines complete.
5. Table top/bottom border: scaleX 0→1 origin left, 500ms ease-editorial.
6. Rows: staggered translateY 20→0 + opacity, 380ms each, 80ms stagger.
7. **After rows finish**, set `activeIndex = 0` and play row-0's reveal (first service active by default).

---

## 8. Row hover / active behavior (desktop)

On `activeIndex === N`:
- Charcoal `#232323`-ish background enters via `scaleX(0→1)` origin-left (compositor-safe; do **not** animate width).
- Number, title, description → white, 200ms.
- Title nudges right 12px.
- Description fades + slides up per tokens.
- Thin white progress line draws L→R at the row's bottom edge.
- Preview reveals in center per that service's geometry (§9).
- Previous preview exits (scale 0.96 + fade, **no blur**) as the new one reveals — overlap the two ~120ms for a clean handoff.

---

## 9. Per-service personality — geometry first

Differentiate through **reveal geometry and easing**, not stacked decoration. All clip-paths live on `preview-reveal`.

**Brand — pop**
- clip-path `inset(6%)` → `inset(0)`, 360ms ease-editorial.
- scale `0.90→1` with `springPop` (visible bounce), rotateZ `−2deg→0`.

**Campaign — wipe**
- clip-path `inset(0 100% 0 0)` → `inset(0)` (left→right), 520ms ease-editorial.
- translateX `−8→0` overshoot, scale `0.94→1` `springSettle`.

**Content — editorial**
- clip-path `inset(12%)` → `inset(0)` + scale `1.06→1` (Ken-Burns settle), 600ms ease-soft.
- Title letter-spacing pulse `0 → 0.04em → 0` over 500ms.

**AI design — scan**
- clip-path `inset(0 0 100% 0)` → `inset(0)` (top→bottom), 560ms ease-soft.
- A single 2px white scan bar translateY-tracks the reveal edge (one element, transform-only).
- Glow = **static** layered box-shadow / low-opacity radial behind. No animated filter.

**Decorative extras (`fx.*`) are OFF by default.** particles (Brand), streaks (Campaign), genDot (AI) stay behind per-service flags so you can A/B them without them shipping into the minimal baseline. Turning more than one on at a time breaks the register — flag if you do.

---

## 10. Click-to-expand

- Uses Framer layout animation (`layout` + `springLayout`) so height changes are interpolated, never jumped.
- Expanded row grows vertically to reveal: 2–3 detail bullets + `Start a project` CTA.
- Preview for that service enlarges ~1.06×.
- Opening row N collapses any other expanded row (single-open accordion).
- Clicking the open row again collapses it.

---

## 11. Loader (total ≤ 2.3s, first-visit-per-session)

Gate behind `sessionStorage` so it doesn't replay on every navigation. `prefers-reduced-motion` → skip entirely, render page directly.

| Beat | Window | Action |
|---|---|---|
| 1 | 0–180ms | White bg, eyebrow "Services I offer" fades in |
| 2 | 180–560ms | "Turning heads" rises in |
| 3 | 560–940ms | "conquering hearts" rises below |
| 4 | 940–1600ms | Four names flash in sequence (165ms each) with a tiny thumbnail crossfade behind each |
| 5 | 1600–2300ms | Curtain exit: clip-path reveal of the real page (`inset(0 0 100% 0)`→`inset(0)`), ease-editorial |

Keep it crisp — if it feels rushed, cut beat 4's thumbnails before extending the budget.

---

## 12. Background atmosphere (all subtle)

- Grain/noise overlay, **≤4% opacity**, `pointer-events:none`, below text.
- Faint radial gradient behind the preview center.
- Thin vertical guide lines matching the reference.
- One handwritten annotation near the preview ("hover to reveal"), desktop-only, hidden on coarse pointer.

---

## 13. Custom cursor (desktop only)

- Mounted only under `@media (hover:hover) and (pointer:fine)`. On coarse pointer it does not exist.
- Native cursor hidden **only inside the section**: `.services-section, .services-section * { cursor: none }` under the same media query.
- Position: two motion values (x, y) via `springCursor`. **Never** in React state.
- Label/variant is low-frequency React state: `idle` = small black dot; over a row = pill "View service"; over the preview = "Open".
- Position and label are separate channels — the dot tracks per-frame, the label swaps on enter/leave only.

---

## 14. Showcase Mode (secret delight)

- Toggle: double-click the headline.
- On: `mode=showcase`, `expandedIndex=null`, cycle `activeIndex` every 1500ms, each transition plays that service's reveal geometry.
- Show a tiny label near the table: "Auto-preview mode".
- Pointer interactions on rows are suppressed while cycling; dblclick headline exits.
- Reduced-motion: still cycles but with instant (0ms) swaps.

---

## 15. Mobile / coarse pointer

- No custom cursor, no pointer-follow/tilt, no hover.
- First service active by default.
- Tap a row → sets active + expands that row's description inline; preview appears **below** the active row (not centered-overlap).
- Swipe left/right on the preview cycles services (`activeIndex ± 1`).
- Layout stays clean and responsive; rows stack, description sits under title.

---

## 16. Degrade matrix

| Context | Behavior |
|---|---|
| `prefers-reduced-motion` | Skip loader; no pointer-follow/tilt; reveals become 120ms opacity fades; no particles/streaks/scan bar; showcase swaps instant. |
| Coarse pointer / touch | §15 tap model; custom cursor + annotation not mounted. |
| Keyboard | Rows are focusable buttons; focus sets active + reveals; Enter toggles expand; visible focus ring; showcase toggle also reachable. |
| Screen reader | Rows are semantic buttons with `aria-expanded`; preview media has real `alt`; decorative atmosphere `aria-hidden`. |

---

## 17. z-index & stacking order (low → high)

1. Grain / radial / guide lines (atmosphere)
2. Table borders + rows (charcoal slide within)
3. Active row content (white text, progress line)
4. `ServicePreview` (above active row)
5. Click-expanded detail area
6. Showcase label / handwritten annotation
7. `CustomCursor` (always on top)

Establish one perspective/stacking context on `preview-viewport`; don't let the preview leak above the cursor.

---

## 18. Open decisions (defaults baked — confirm or override)

1. **Starting point:** building fresh from the screenshot into your existing project. If you have current code, hand it over and I'll rewrite this as an edit-in-place spec.
2. **Register:** personalities via geometry; `fx.*` decorations off by default. Flip individual flags to test.
3. **Loader frequency:** first-visit-per-session; reduced-motion skips. If you want it every load, say so.
4. **Expanded + hover:** while a row is click-expanded, hovering *other* rows does nothing (click to switch). Alternative is "hover always previews, click only expands" — pick one.
5. **Showcase + pointer:** showcase ignores hover; dblclick exits. Alternative: hover pauses/resumes.
6. **Copy + CTA hrefs:** reference uses repeated placeholder text; real per-service descriptions, detail bullets, and `ctaHref` destinations still needed.

---

## 19. Build order — binary gates between phases

**Phase 0 — static parity.** Layout matches reference at all breakpoints, data model wired, 4 rows render placeholder media, row 0 active (no motion). *Gate:* pixel-parity with reference, zero console errors.

**Phase 1 — hover/active core.** Charcoal scaleX slide, text swap, title nudge, description slide, progress line, sticky activeIndex. *Gate:* hover moves active cleanly; moving onto the centered preview does **not** flicker.

**Phase 2 — preview rig.** §4 rig, per-service reveal geometry, pointer follow+tilt, clean exit (scale+fade, no blur). *Gate:* reveal + pointer-track run together at 60fps; row-switch handoff is smooth.

**Phase 3 — cursor + expand + FSM.** Custom cursor with correct labels, click-expand layout animation, full FSM arbitration. *Gate:* expand/collapse smooth, cursor labels correct, expanded+hover rule behaves as specified.

**Phase 4 — loader + entrance + showcase + atmosphere + degrade.** *Gate:* loader ≤2.3s, entrance sequence in order, dblclick toggles showcase, reduced-motion path verified, mobile tap+swipe verified.

Do not advance a phase until its gate passes.
