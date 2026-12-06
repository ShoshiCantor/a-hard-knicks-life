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

One requestAnimationFrame clock drives all visuals, markers, camera, lighting and transitions. Wage phases [6,3,5,4,7,6,3] = 34 seconds; income [6,3,5,8,10,8,3] = 43 seconds; ordinary games 18 seconds; boundaries 1.5 seconds. Complete production cycle: 1,561.5 seconds (26m 1.5s), including the 14 opponent-arena stories. Each game completes exactly one rotation. No accumulating story timers. Opponent-arena stories use [3,3,5,6,7,8,3] = 35 seconds; with them the production cycle is 1,561.5 seconds.

Serve this directory locally, or open the regenerated sibling `MSG_ticket_heatmap.html` standalone build. `?game=1&offset=28&paused=1` shows annual-income consumption; `?game=25&offset=28&paused=1` shows Lakers years. `?dev=1` retains preview controls, and `?dev=1&comparison=opponent_arena&scenario=multiple` retains the pending adapter's illustrative preview.

## Opponent-arena comparison

Assignments come from `Knicks.xlsx` (comparison code 1, "comp to opponent"): 14 games, embedded in `arena-comparison-data.js` as `MSG_ARENA_ASSIGNMENTS` with their original low/median/high category. That list alone decides which games play this story. `knicks_opponent_arena.json` is the supplied `median_ticket_price_comparisons.json`, unchanged, and is embedded verbatim as `MSG_ARENA_SOURCE`. `MSG_ARENA.buildRows` matches rows by date and opponent, and reports anything it cannot match instead of filling it in.

Method: the supplied file compares MSG's arena-wide median asking price (`msg_median`) with the opposing home arena's median (`away_median`) for each matchup, so the story is median vs median for all 13 supplied games. The MSG ticket reads "ALL SECTIONS · MEDIAN" with no section zoom, because an arena-wide median has no single seat. The spreadsheet category is kept as `assignedPriceType` but not used for the price. `msg_median` is not the median of this site's section medians (Orlando: $765.58 vs $430.23), and its upstream method is not in the repository.

Jan 29, 2027 Hawks is assigned (low) but has no supplied row. It plays the story with its finalized low selection ($156, Section 222, the report's lowest observed asking price), shows State Farm Arena as Unavailable, and computes no ratio. Adding a row for 2027-01-29 to the JSON and the embedded data turns it into a normal comparison.

| # | Date | Opponent | Category | MSG median | Arena median | Ratio | Premium |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2 | 2026-10-25 | Orlando Magic (Kia Center) | median | $765.58 | $245.80 | 3.1× | 211% |
| 5 | 2026-11-05 | Chicago Bulls (United Center) | median | $929.32 | $315.19 | 2.9× | 195% |
| 8 | 2026-11-22 | Portland Trail Blazers (Moda Center) | median | $1,058.75 | $168.37 | 6.3× | 529% |
| 12 | 2026-11-29 | Atlanta Hawks (State Farm Arena) | low | $863.30 | $299.19 | 2.9× | 189% |
| 14 | 2026-12-24 | Utah Jazz (Delta Center) | median | $704.00 | $198.39 | 3.5× | 255% |
| 17 | 2027-01-12 | Denver Nuggets (Ball Arena) | median | $773.90 | $317.12 | 2.4× | 144% |
| 19 | 2027-01-17 | Dallas Mavericks (American Airlines Center) | high | $990.59 | $341.16 | 2.9× | 190% |
| 24 | 2027-01-29 | Atlanta Hawks (State Farm Arena) | low | $156.00 (low, Sec. 222) | not supplied | — | — |
| 26 | 2027-02-05 | Toronto Raptors (Scotiabank Arena) | median | $677.71 | $268.45 | 2.5× | 152% |
| 30 | 2027-02-28 | Philadelphia 76ers (Xfinity Mobile Arena) | low | $1,524.54 | $603.57 | 2.5× | 153% |
| 34 | 2027-03-17 | Sacramento Kings (Golden 1 Center) | high | $611.73 | $235.67 | 2.6× | 160% |
| 36 | 2027-03-23 | New Orleans Pelicans (Smoothie King Center) | low | $589.75 | $94.27 | 6.3× | 526% |
| 39 | 2027-04-04 | Boston Celtics (TD Garden) | low | $1,171.85 | $455.80 | 2.6× | 157% |
| 41 | 2027-04-11 | Indiana Pacers (Gainbridge Fieldhouse) | median | $590.21 | $217.42 | 2.7× | 171% |

Ratio = MSG / arena median and premium = (MSG − arena) / arena × 100, both from unrounded values (a 3.1× ratio is a 211% premium, not 310%). Ratios show one decimal below 10× and whole numbers above. The dollar difference is the difference of the two displayed, cent-rounded prices, so the on-screen arithmetic adds up. Wording adapts: premium ("the price. One night at the Garden."), MSG cheaper ("The Garden costs less this time."), within rounding of equal ("About the same price."), or missing ("Comparison pending").

Sequence (phases [3,3,5,6,7,8,3] = 35 s, unchanged from the adapter): establish on the heatmap → shared ticket reveal (zooming to a section only when one exists) → "What does a typical ticket cost at <arena>?", then the opposing ticket slides in on the right in team colors → scoreboard rows fill in proportion to the two prices → the rows hand their space to the ratio and difference → shared return to the arena. Adding these 14 stories lengthens the production loop from 1,323.5 s to 1,561.5 s (26m 1.5s).

Team arena names and colors live in `MSG_ARENA.config.teams`. They are approximate brand primaries, chosen to stay distinct from Knicks blue (Orlando uses Magic black, New Orleans uses Pelicans red), and need a final brand check. Toronto's median is shown in US dollars as supplied; confirm the source was not in Canadian dollars.

## Validation and files

Updated: app.js, comparison.js, comparison-data.js, income.js, story-view.js, index.html, the two canonical comparison JSON files, README.md and validation reports. Added: sections.js, price-scale.js, price-markers.js, price-markers.css, price-markers-data.js and the report JSON. Standalone rebuilt. Geometry, textures, mapping, source medians and opponent adapter are untouched.

Automated suites cover all 26 assignments and arithmetic over 101 progress positions, 82 marker prices, floor/VIP matching, missing inputs, all 41 color fields, preserved input geometry/data, viewport label separation, 100 complete loop cycles, opponent-adapter scenarios, and standalone script parsing. Browser checks cover all 26 rendered tickets/categories/sections/takeaways and all 41 pairs of marker prices, including missing VIP leaders. Additional visual checks cover opening-night year strips, Lakers/Warriors, cheap-game colors, 1920x1080 composition and resets.

Remaining manual checks: physical projection readability at venue distance, LED/material calibration, and surveyed premium seating alignment. The opponent-arena dataset covers 13 of 14 assigned games (Jan 29 Hawks missing). The existing 41-game schedule and upstream section-median aggregation are preserved, not independently validated against a league schedule or raw listings.

Run the portable production validation with `node tests/exhibition.cjs` from the repository. It checks embedded/raw parity and the original date/opponent/category assignments.
