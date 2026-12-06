# It's a Hard Knicks Life!

A continuous, section-based MSG ticket price heatmap with selected-ticket affordability stories for the 2026–27 Knicks home-game sequence.

## Run and preview

Open `MSG_ticket_heatmap.html` for the self-contained local build, or serve this source folder with `python3 -m http.server 8765`.

- Normal exhibition: `index.html` (starts at game 1, all 41 chronological games).
- Christmas prototype: `?game=15`.
- Christmas development controls: `?game=15&dev=1`.
- Pause at a specific point: `?game=15&offset=21&paused=1`.
- Extreme-value check: `?game=25&offset=17.5&paused=1`.

The development-only panel selects a game, replays, scrubs, pauses, and adjusts each phase duration. Timing edits last for that browser session. Change `DEFAULT_DURATIONS` in `comparison.js` for persistent defaults. Regular exhibition mode has no extra audience controls.

## Timing and synchronization

The single existing requestAnimationFrame clock drives rotation, heatmap transition, camera, ticket, earnings, and game counter. The 14 minimum-wage games use:

| Phase | Seconds |
| --- | ---: |
| Establish arena | 3 |
| Focus section | 2 |
| Ticket reveal | 4 |
| Introduce wage | 3 |
| Accumulate earnings | 7 |
| Hold takeaway | 6 |
| Return to arena | 2 |

That is 27 seconds per story, followed by the existing 0.9-second color transition. Other games remain 18 seconds plus transition. With the 12 income stories added below, total loop: 1116.9 seconds (18 minutes, 36.9 seconds). Each game completes one rotation. Camera zoom follows the selected section during the narrative and returns to the original fixed orientation. No narrative timers are allocated. Hidden tabs pause the exhibition clock.

## Data and precision

`knicks_minimum_wage.json` is the supplied 14-row supplement, unchanged; `comparison-data.js` embeds that same content for offline use. `comparison.js` joins by exact date and normalized opponent, including the original `NBA Cup:` prefix. Duplicate assignments, invalid tickets, opponent mismatches, or unmapped sections are reported and skipped safely.

The heatmap and stat line still use the original section median dataset. The selected ticket uses only the supplementary section and price; it does not overwrite a heatmap median or reselect a ticket. Low/high ticket observations and section medians are distinct inputs and need not agree.

Labor uses the user-specified fixed benchmark, **$17/hour**, 8-hour days and 40-hour weeks. It is gross earnings, not disposable income. Earnings interpolate in integer cents and stop at the exact supplied price. Hours/day/week conversions use unrounded price / wage, then display one decimal. The supplied derived values are validated within rounding tolerance. Workday/week blocks represent exact hours, including partial final blocks. Up to 30 marks are shown; larger values group multiple whole units per mark. The Lakers and Warriors $14,984.29 prices remain unchanged and under review by the project authors. They do not change or extend the existing $200–$12,000 heatmap legend.

## Files

- `app.js`: Three.js scene, section focus shader, camera, single exhibition clock, game controls and opt-in preview UI.
- `comparison.js`: pure validation, timeline, phase states, and earnings/block arithmetic.
- `story-view.js`: reusable physical-ticket reveal/return with the minimum-wage middle sequence.
- `story.css`: ticket perforations, decorative nonfunctional barcode, typography, work blocks and exhibition layout.
- `comparison-data.js`, `knicks_minimum_wage.json`: supplementary comparison input.
- `index.html`: original arena layout and new module/style includes.
- `data.js`, `model.js`, `mapping.js`, `textures.js`, `three.js`: original pricing, detailed geometry, approximate mapping, embedded textures and Three.js runtime, preserved.

## Adding the other comparison types

Do not assign extra comparisons to a game. Append each game's one assigned row to `window.MSG_COMPARISONS`, retaining `eventDate`, `opponent`, `comparisonType`, `priceType`, `section`, and `ticketPrice` plus its comparison-specific fields. Do not reuse minimum-wage formulas for the other comparisons.

Before `app.js`, define an adapter in `window.MSG_COMPARISON_ADAPTERS` keyed by `median_income` or `opponent_arena`:

```js
window.MSG_COMPARISON_ADAPTERS = {
  opponent_arena: {
    prepare(row, slots) {
      // Populate slots.copy, slots.takeaway, slots.footer with this comparison's DOM.
      // Assign user/data text with textContent.
    },
    render(row, state, slots) {
      // Derive the middle animation from state.phase/progress; no timers.
      // Control slot visibility/opacity. The common ticket and camera are already driven.
    },
    reset() { /* release any adapter-specific state */ }
  }
};
```

All registered types reuse the same selected-section mask, projected origin, camera zoom, physical-ticket shell, return transition, and chronological scheduler. Unregistered types keep the ordinary arena view. The existing minimum-wage renderer is the default; the median-income adapter runs 12 real production assignments; the opponent-arena adapter is also available in development preview.

## Physical lighting

No hardware/lighting transport was present in the inspected project. `window.MSG_EXHIBITION_STATE` exposes the active zero-based game, date, next game, rotation angle, heatmap blend, section, phase, and focus amount. An optional `window.MSG_LIGHTING.update(state)` hook is called from the same render frame. This is a synchronization interface, not a tested hardware integration. A lighting bridge should use this shared clock, especially because story games now last longer.

## Placement limits and validation

Section positions reuse the existing user-overlay alignment, not surveyed boundaries. The focus texture uses the existing nearest-anchor blending, and the origin marker is placed on the nearest mapped seating geometry. Bridge/balcony sections such as 420 inherit the original upper-surface approximation. No row or seat number is invented. The original unplaced heatmap sections (205, 228, 229) remain unplaced.

Verified: all 14 date/opponent joins and displayed ticket prices/hours in the browser; Christmas ticket, labor and takeaway frames; $14,984.29 workweek layout; return/next-game reset; no browser errors. Pure tests cover all 41 game boundaries, 100 loop cycles, source preservation, exact earnings, partial blocks, missing/invalid assignments and unsupported comparison fallback. Projection/physical LED hardware still needs exhibition testing.


## Household income production stories

`knicks_median_income.json` contains 12 supplied real comparisons, preserved verbatim, from the September 1, 2026 snapshot. `comparison-data.js` embeds these alongside the unchanged 14 wage rows. Dates, normalized opponents, section anchors, ticket categories, positive prices and annual benchmarks are validated; duplicate assignments are rejected. All 12 rows match with no conflicts. No income row is synthesized for December 6; that date is also absent from the existing 41-game schedule, which remains unchanged.

Income stories retain [3,2,4,7,10,8,2] second phases (36 seconds); wage stories retain 27 seconds and unassigned games 18 seconds. The shared clock now uses each game's phase durations for both rotation and storytelling. Including 0.9-second boundaries, the complete production cycle is 1116.9 seconds (18 minutes 36.9 seconds). One complete rotation per game, with the original heatmap boundary transition.

Opening night uses Section 118, HIGH, $46,605: 55.6% of annual household income and 6.7 months. All five $14,984.29 observations remain unchanged pending review (214.6% monthly). Calculations use each row's supplied annual household income, currently $83,778; derived values agree with every supplied row. Below three months, the main percentage is monthly; at three months or more, it is annual. This threshold is visual presentation, not an affordability classification. Percentages are not capped. Source, year, threshold and phase timings remain configurable in MSG_INCOME_CONFIG. Household income is provisional and gross, before taxes/living expenses.

Production labels show the supplied LOW/MEDIAN/HIGH category and observed-price wording; only explicit `?dev=1&comparison=median_income&price=1500` previews use illustrative labels. Synthetic scenarios remain separate from source data. Heatmap, stat-line prices, geometry and lighting hook are unchanged. Upper-section focus retains the existing approximate mapping.

Validated all 12 rendered ticket prices, categories, sections and takeaway percentages in the browser. Arithmetic, unique assignment and 100 full-cycle boundary checks are in `work/heatmap/test_income_production.cjs`. Wage, income, arena, projection and standalone checks also pass.

## Opponent arena development prototype

Open `?dev=1&comparison=opponent_arena&scenario=multiple`. The Comparison preview menu adds six illustrative scenarios: slight (275 / 250), multiple (900 / 250), extreme (40000 / 250), cheaper (150 / 250), equal (250 / 250), and missing (900 / unavailable). Prices are synthetic staging values, never saved into source data or used in normal exhibition playback. Exactly one in-memory row replaces the selected game's preview assignment. Select Production assignments to restore the real loop.

`arena-comparison.js` supplies the adapter, pure calculations, scenarios and configuration. Both tickets stay visible during the comparison and takeaway. Equal-width bar tracks share the same maximum, so colored lengths are directly proportional to the supplied prices. Missing, nonnumeric, zero, negative, nonfinite and overflow values suppress the ratio and premium. 900 / 250 = 3.6 times the price, a 260% premium, and a $650 difference. Lower MSG prices use LESS and percent lower; identical prices use SAME PRICE.

Set `window.MSG_ARENA_CONFIG` before loading the module to configure source, collectionPeriod, methodology, teams and durations. Defaults are [3,2,4,5,7,8,2] seconds: 31 seconds plus the existing boundary transition. Preview timing controls remain available. Rows may override dataSource, collectionPeriod, methodology, opponentCity and opponentColor. The second ticket deliberately contains no selected section, seat, row, matchup or event date.

The initial team profile is Philadelphia: Xfinity Mobile Arena, with Sixers red/blue. Arena identity reference: https://www.xfinitymobilearena.com/teams/detail/philadelphia-76ers . Other teams use an explicitly unspecified arena/city and neutral color until supplied via configuration or real rows; no invented arena metadata. Add team profiles as the partner's dataset arrives.

When `knicks_arena_comparison.json` arrives, append its rows to MSG_COMPARISONS, preserving the exact date/opponent join, one assignment per game, priceType, selected section and ticketPrice. The adapter computes results directly from ticketPrice and opponentArenaMedianPrice. Do not copy the second price into the heatmap or stat line. Source and methodology remain provisional until supplied. No hardware integration changes.

Changed source files: arena-comparison.js (new), app.js (guarded preview and scenario menu), story-view.js (adapter cleanup on story reset), story.css (two-ticket broadcast layout), index.html (module include), README.md. Tests: work/heatmap/test_arena.cjs; existing wage, income, projection and standalone checks pass. Browser checks cover all six scenarios, return, next-game reset and wage-story restoration without reloading.


## Slower graphic transitions

Zoom/focus now takes 3 seconds, ticket reveal 5 seconds, and return 3 seconds. Each comparison introduction has one additional second; takeaway fades are gentler. Game-boundary color blends take 1.5 seconds. Wage stories last 31 seconds, income stories 40 seconds, and arena previews 35 seconds. The synchronized production loop is 1245.5 seconds (20 minutes 45.5 seconds); prices and comparison assignments are unchanged. These settings supersede the earlier timing examples above.


## Shoshi Version 2 arena layout

The arena view now follows Figma page Shoshi Version 2: static three-line matchup/date at upper left, live 1–41 count at upper right, larger centered rotating geometry, and a horizontal price legend with orange labels. New Amsterdam and Archivo Black are embedded in shoshi.css; their OFL licenses are in font-licenses.txt. The Figma still image is represented by its original live model and data. Logarithmic tick positions remain mathematically correct rather than evenly spaced. The stat-line and orbit are hidden in this layout; their source data is unchanged. Ticket-story layouts and timing are preserved, with the section origin adjusted for the new canvas position.
