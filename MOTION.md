# MOTION.md — engineeringadmissions · Decision Atlas

Read this in full before you design, generate or animate anything for this brand.
**Sources:** the reference frames in `examples/01–05` (taken from the approved motion study), and the owner's typed values in `brand.md` and in the owner's Decision Atlas spec (PRD §11, §13; OD-03).
**Master look:** one look only. A dark "map room" (ink) interrupted by full-bleed paper bands. All five frames share it.
**Feeling:** professional. Expertise and seriousness, never salesmanship.

---

## 1. Colours

| Hex | Name | Use | Seen in |
|---|---|---|---|
| `#0b1120` | ink | Base background for the map room | 01–04 |
| `#131d32` | ink-soft | Raised surfaces: node pills, selected tab, panels | 01, 04 |
| `#f3f0e8` | paper | Text on ink; paper-band backgrounds; brochure card | all |
| `#e8e4d8` | paper-deep | Cards that sit on paper bands | — (not in frames; ASK ME before using it prominently) |
| `#8fffe0` | mint | **Next step / clarity**: primary buttons, the emphasised headline line, the season hand, focus outlines, labels on ink | 01–04 |
| `#45c6ad` | mint-dark | Mint lines and strokes (signal line, dashed underlines) | 01–03 |
| `#0b6b58` | mint-ink | Mint *meaning* as text or fills on paper (§03 numeral) | 05 |
| `#ff745c` | coral | **Decision point** on ink (node dots, decision notes) | 01, 03 |
| `#b3402b` | coral-ink | Decision point on paper (method progress line, filled step dots) | 05 |
| `#f4d35e` | yellow | **Verify / caution** on ink (marker underline, medical scope line, "illustrative" labels) | 01, 03, 04 |
| `#7a5b00` | yellow-ink | Verify on paper (brochure glyphs) | 03 |
| `#86a9ff` | blue | **Official information / route layer** on ink (dashed route ring, authority chips, orb) | 01, 04 |
| `#2f53b8` | blue-ink | Official information on paper | 03, 05 |

Rules:
- Every signal colour travels with a glyph and a word. Colour is never the only signal. The glyphs: ◆ fact, ▲ verify, ● decision, → next step, ✎ guidance, ◌ illustrative.
- Signal colours are never used as text colour on paper. Use the `-ink` versions there.
- Proportions: ink about 65%, paper about 25%, signals together at most about 10%. Mint is the only signal colour that fills large shapes (primary buttons, orbs).

## 2. Fonts and type sizes

| Role | Font | Size and setting |
|---|---|---|
| Display headline (hero) | Space Grotesk 500 | clamp(2.8rem → 6rem), line-height 0.92, tracking −0.035em. 3 short lines (frame 01) |
| Section headline | Space Grotesk 500 | clamp(2.1rem → 4.4rem), line-height 0.98 (frames 03–04) |
| Step or panel title | Space Grotesk 500 | clamp(1.6rem → 2.8rem) (frames 04–05) |
| Body | Manrope 400 | 17 px / 1.6. Lead paragraph about 1.25rem |
| Labels, nav, stamps, data | DM Mono 500 | 11–13 px, UPPERCASE, tracking 0.06–0.1em |
| Stamp text | DM Mono 500 on a circular path | Fits the full circumference (frame 05) |

The landing page sections carry no labels above their headlines (owner, 28 Dec 2026). A page label, where one is used (the 404), is mono and preceded by a 28 px rule.

## 3. Timing (in, hold, out)

Owner-typed values from the Decision Atlas spec. Stills can't show timing.
- **Micro** (hover, focus): 120–180 ms. **Short** (menus, state changes): 220–320 ms. **Medium** (reveals): 420–650 ms. **Expressive** (headlines, map assembly): 700–1100 ms. **Story** (the full hero entrance): ≤ 1800 ms.
- **In:**
  - Headline lines rise through a mask, 110 ms apart.
  - Lists and cards stagger 70–100 ms. Never more than 8 items. Anything beyond that arrives together.
  - Primary buttons land within 300 ms of the main message. Navigation and form controls are never delayed.
- **Hold:** content holds until the visitor acts. Nothing auto-advances, and there are no carousels.
- **Out:** on-page content doesn't leave. When a state changes, the old state compresses or dims (to 0.35 opacity) while the new one expands from the same place. Route switches take 650–850 ms in total.
- **Idle:** the atlas floats 6–12 px over 8 s, rings morph slowly, and a highlight travels the season ring every 5 s, and orbs travel the rings (§4 Orbits). Idle motion stops off-screen and with reduced motion. There is no on-page pause control (owner decision, 7 Nov 2026; this knowingly falls short of WCAG 2.2.2).
- **Scroll-linked:** scrubbed moves trail the scroll by 300 ms, so they feel weighted but never fall behind the reader.
- **Reveal trigger:** entrances start when an element's top crosses 80% of the viewport, and play once.

## 4. How things move

- **Frame rate:** on the web, the display's native refresh rate. For video exports, 30 fps.
- **Easing:**
  - `cubic-bezier(.22,.8,.2,1)` is the primary curve (entrances).
  - `cubic-bezier(.65,0,.35,1)` for state-to-state moves.
  - `cubic-bezier(.34,1.36,.64,1)` only for organic things (nodes, orbs, the stamp press), which settle with a slight overshoot.
  - `linear` only for progress lines and travelling highlights.
  - **Medical** content uses `cubic-bezier(.4,0,.2,1)` with every duration × 1.3, and no directional entrances.
- **Engine:** GSAP: core, ScrollTrigger, SplitText, DrawSVG and Flip (OD-08). The curves above are registered as custom eases. GSAP's own named eases (power, back, elastic, bounce and the rest) are never used.
- **Text splitting:** headlines split into lines only, rising through a mask, never words or characters. The full sentence stays as the accessible name.
- **Signature moves:**
  - ~~**Flatten**~~ **Removed (owner, 7 Nov 2026).** The atlas keeps its full shape and size while the page scrolls: it never flattens, shrinks or fades.
  - **Orbits** (owner, 7 Nov 2026): seven small orbs ride the rings, mint on the paper rings and blue on the dashed route ring (which runs the other way). One lap takes 26 s, 38 s or 52 s from the inner ring outwards. They are idle motion: still off-screen and fixed in place with reduced motion.
  - **Scan:** a mint line passes once over the §01 card, and each line's glyph pops as the line crosses it. No annotations or leader lines (owner, 28 Dec 2026; frame 03 still shows them).
  - **Route flood:** a new colour floods the route line and the orb re-forms (frame 04).
  - **Progress:** a coral line grows down the steps (frame 05).
  - **Stamp press:** the stamp scales from 1.08 to 1 and settles from −6°.
  - **Pinned journey** (desktop, 1240 px and wider): §03 The method pins and travels sideways through its four steps. The coral progress line grows left to right, and the stamp presses at the end. Scroll distance equals travel distance, so the page scrolls at its normal speed. Below 1240 px, or with reduced motion, the steps stay a vertical list and the line grows down (frame 05).
- **What makes it feel handmade:**
  - Rings and stamp rims are slightly irregular, never perfect circles (frames 01, 05).
  - Dashed lines mean a *possible* route, and solid lines a confirmed one.
  - When a node moves, a ghost outline stays at its start point for 300 ms.
- **Only transforms and opacity** for anything continuous or tied to scrolling.

## 5. Texture and finish

- Flat colour. No grain, noise, glass blur or drop-shadow stacks (none in the frames).
- The only gradients are a soft radial highlight on orbs and the core (frames 01, 04).
- Lines are 1–1.5 px. Rings and route rings are thin. Pills and buttons are fully rounded (999 px). Cards have a 14 px radius (frame 03).
- Big negative space, asymmetric two-column layouts, and a vertical section rail on the right edge (frames 01–04).
- Photography: **ASK ME.** No frame contains photography.
- Logo: **ASK ME.** Only the placeholder three-bar mark exists.
- Sound: none.

## 6. Five things this motion must never do

1. **Never create urgency or imply a guaranteed seat.** No countdowns, "limited seats", flashing or pulsing alarms. No "seat booking", "donation" or "direct admission" wording (brand.md).
2. **Never shake, flash or strobe**, not even for errors. Errors are a coral line plus words.
3. **Never hijack scrolling** or hide essential content behind an animation. The one exception is the pinned journey (§4): native scroll speed, desktop only, and every step readable without it. Every state is readable when motion is off.
4. **Never animate number counters** through intermediate values, or show any number without a source.
5. **Never let colour carry meaning alone**, and never put the bright signal colours as text on paper.

## 7. One example done right: the hero entrance (frame 01)

| Time | Shot |
|---|---|
| 0–300 ms | Ink background. The header drops 12 px into place. The three mint bars of the mark rise one after another (70 ms apart) |
| 300–1280 ms | "Less noise." / "More direction." / "A path that fits." each rise through a mask, 110 ms apart. "More direction." is mint and grows from 0.88 to 1 |
| 300–1400 ms | Right side: the atlas fades in while rotating from −23° to −15°. The rings draw in. The dashed blue route ring fades in |
| 620–900 ms | The lead paragraph, stage selector and buttons rise 14 px and fade in. The buttons are in place within 300 ms of the last headline line |
| 900–1170 ms | The nodes pop in one at a time, 90 ms apart (Engineering, Medical, Colleges, Ask) with a slight overshoot |
| 1350–1800 ms | The "YOUR PATH" core arrives last, growing from 0.76 to 1 |
| Hold | Idle float and the slow ring morph. The season hand points to the current phase. There is no pause control (owner, 7 Nov 2026). With reduced motion on, frame 01 appears instantly and nothing moves |
