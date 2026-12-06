# It's a Hard Knicks Life!

Live exhibition: https://isabelzulawski.github.io/a-hard-knicks-life/

## December 6, 2026 data update

The supplied `knicks_minimum_wage-2.json` and `knicks_median_income-2.json` replace the canonical `knicks_minimum_wage.json` and `knicks_median_income.json`; `comparison-data.js` embeds those exact 14 + 12 rows. Each row is matched by its supplied event date and validated opponent, preserving comparison type and price category. No new comparison is invented for the other 15 games. The pending opponent-arena adapter and its development scenarios remain intact.

`knicks_games_prices_report.json` (the actual attachment name, without `(1)`) and `price-markers-data.js` supply all 82 low/high markers across the 41 games. Report date strings are matched by their supplied YYYY-MM-DD prefix, consistent with the original schedule and comparison files; no timezone reinterpretation or schedule replacement occurs. December 6 Washington is absent from both the original schedule and the supplied report; December 4 remains the original TBD game.

## Heatmap and physical lighting

The original multicolor palette is restored: blue, cyan, teal, green, yellow, orange, red and magenta. Price thresholds and normalization remain fixed. Colors interpolate through the eight original palette anchors; the table below records the resulting colors at each price threshold.

The original heatmap contains 3,084 supplied per-game section medians, range $214–$11,653.84. Quartiles: $390.21 / $516.87 / $882.42; 90th percentile $1,381.12; 95th $2,023.75; 99th $4,222.29. The upstream raw listings, weighting, deduplication and collection dates are not included, so those upstream choices cannot be independently reconstructed. No reaggregation is performed. `data.js`, geometry and section mapping are unchanged. Missing section values are still blended visually from neighboring mapped sections, without adding observed values.

`price-scale.js` is the single global log scale for the texture, legend and physical-model reuse. Each price sits at log(price / $200) / log(60), so equal ratios get equal bar width:

| Price | Normalized position | sRGB color |
| --- | --- | --- |
| $200 | 0 | #2445a7 |
| $500 | 0.224 | #1cb3ba |
| $1,000 | 0.393 | #8ad976 |
| $2,000 | 0.562 | #f3df49 |
| $5,000 | 0.786 | #eb6d39 |
| $12,000 | 1 | #a81765 |

Below/above endpoints clamp to endpoint colors. Interpolation uses log price within each interval and linear-light RGB between color stops. The legend labels ($200, $500, $1k, $2k, $5k, $12k) sit at these positions. The $331,810.98 individual listing does not set this scale. Both stop positions and colors are constant across games. `MSG_PRICE_SCALE.colorForPrice(price)` returns sRGB bytes; `normalize(price)` and `colorAt(normalizedValue)` support spatially blended values. Physical LED gamma, brightness and material calibration still require hardware testing. Existing `MSG_LIGHTING.update(state)` and the single render clock remain intact; state now includes `priceScaleVersion` and `sectionMapped`.

## Annotations and mapping limits

Blue labels show Lowest observed price; orange labels show Highest observed premium price when the supplied section is FLOOR, VIP or SUITE. The December 4 report uses ordinary Section 212 for its high, so its label is Highest observed price, without claiming premium seating or independently verifying an arena-wide absolute maximum. These are secondary-market asking prices, never transactions.

`sections.js` normalizes case and separators. FLOOR 1–12 reuse the existing numbered floor anchors; FLOOR 4 / Floor 4 resolve to anchor 4. All placements remain approximate, derived from the supplied overlay and nearest existing seating geometry, not surveyed seats. `VIPE` and `VIP11` have no verified anchors. They retain their prices and story assignments, display Location unavailable, and receive no leader line, selected-section ring, focus mask or targeted zoom. Three comparisons use these fallbacks: Jan 25 Clippers (VIPE), Dec 27 Nets (VIP11), Mar 24 Rockets (VIPE). Original unplaced heatmap sections 205, 228 and 229 remain unplaced.

Two side rails reserve the matchup area above and legend below; projected leader endpoints rotate and zoom with the model. Labels fade in during the six-second establish phase, out before ticket reveal, and return near the end of the return phase. Missing reports/individual prices are hidden. Stat-line DOM and updates were removed; the Shoshi Version 2 header, typography, arena, and team colors remain.

## Affordability stories and loop

Wage: $17/hour, 8-hour days, 40-hour weeks, 52 weeks/year. Earnings use integer cents; up to 30 proportional marks use hours, workdays, workweeks or work years. The running time label crossfades from hours to larger units. Lakers: $80,826.74 = 2.29 work years; Warriors: $89,773.50 = 2.54 work years. Values are gross, before taxes/living expenses.

Income: provisional $83,778/year, $6,981.50/month. Below 3 months the takeaway is monthly; otherwise annual. Prices above one annual income consume separate year strips (up to 12 grouped marks for extreme future inputs). Percentages are never capped, and remaining bars never become negative. Opening night: $331,810.98 in FLOOR 4 = 47.5 months / 3.96 years / 396.1% annual income. No September 1 snapshot wording remains in production affordability stories.

One requestAnimationFrame clock drives all visuals, markers, camera, lighting and transitions. Wage phases [6,3,5,4,7,6,3] = 34 seconds; income [6,3,5,8,10,8,3] = 43 seconds; ordinary games 18 seconds; boundaries 1.5 seconds. Complete production cycle: 1,323.5 seconds (22m 3.5s). Each game completes exactly one rotation. No accumulating story timers. Opponent-arena adapter timings are unchanged.

Serve this directory locally, or open the regenerated sibling `MSG_ticket_heatmap.html` standalone build. `?game=1&offset=28&paused=1` shows annual-income consumption; `?game=25&offset=28&paused=1` shows Lakers years. `?dev=1` retains preview controls, and `?dev=1&comparison=opponent_arena&scenario=multiple` retains the pending adapter's illustrative preview.

## Validation and files

Updated: app.js, comparison.js, comparison-data.js, income.js, story-view.js, index.html, the two canonical comparison JSON files, README.md and validation reports. Added: sections.js, price-scale.js, price-markers.js, price-markers.css, price-markers-data.js and the report JSON. Standalone rebuilt. Geometry, textures, mapping, source medians and opponent adapter are untouched.

Automated suites cover all 26 assignments and arithmetic over 101 progress positions, 82 marker prices, floor/VIP matching, missing inputs, all 41 color fields, preserved input geometry/data, viewport label separation, 100 complete loop cycles, opponent-adapter scenarios, and standalone script parsing. Browser checks cover all 26 rendered tickets/categories/sections/takeaways and all 41 pairs of marker prices, including missing VIP leaders. Additional visual checks cover opening-night year strips, Lakers/Warriors, cheap-game colors, 1920x1080 composition and resets.

Remaining manual checks: physical projection readability at venue distance, LED/material calibration, and surveyed premium seating alignment. Partner's opponent-arena production dataset is still pending. The existing 41-game schedule and upstream section-median aggregation are preserved, not independently validated against a league schedule or raw listings.

Run the portable production validation with `node tests/exhibition.cjs` from the repository. It checks embedded/raw parity and the original date/opponent/category assignments.
