# Rootzone claims
Last updated: 2026-12-08 (night)

Every factual claim on `index.html` (page) and `README.md`, tagged `[data]` / `[lit]` / `[interp]`.
Status `[verify]` means **no source has been fetched yet**. On 2026-12-08 the night session's web fetches (fao.org, nasa.gov, open-meteo.com) were denied by the permission system, so nothing below has been re-fetched tonight. No value below comes from memory.

## A. Checked against in-repo evidence (code or data files)
| # | Claim (where) | Tag | Evidence | Status |
|---|---|---|---|---|
| A1 | ET₀ from Open-Meteo, "past 30 days and next 14" (page How-it-works, README) | [data] | `index.html` line 81: `past_days=30&forecast_days=14` | OK |
| A2 | "cross-checked against our own FAO-56 calculation" | [data] | `verify/et0-agreement-2026-12-07.json`, 2,920 days, R² 0.921–0.985 (`VERIFY.md`) | OK. The cross-check used ERA5 archive variables, not the forecast feed the page shows. The wording is accurate as a one-off check. |
| A3 | ETc = Kc × ET₀; Kc follows the four growth stages | [data] | `core.js` `kcAt` (FAO-56 eq. 66 shape); locked cases PASS 7/7 (`~/lab/verify/kimiya/2026-12-07.json`) | OK |
| A4 | Available water = soil holding × root depth; water when depletion > p; refill to field capacity | [data] | `core.js` `waterBalance` lines 85–88 | OK |
| A5 | "Rain counts at 80% when over 2 mm" | [data] | `core.js` line 86 (`w.rain > 2 ? .8*w.rain : 0`) | Code matches the text. A published basis for 80% / 2 mm is **[verify]**, see C4. |
| A6 | Root depth 30% → 100% by end of development, "Rootzone's own simplification" | [data] | `core.js` `rootFrac` | OK (wording approved 2026-12-07, DECISIONS.md) |
| A7 | Tank "starting half full" (tank note) | [data] | `core.js` line 82 `tank = tankCap/2` | OK |
| A8 | Harvestable rain = rain × roof × 0.85 | [data] | `index.html` line 103, `core.js` line 89 | Code is consistent. Basis for 0.85 **[verify]**, see C5. |
| A9 | "No build step and no API keys" (README) | [data] | `index.html` loads only local `kit.js`/`core.js`, and the Open-Meteo URL has no key | OK |
| A10 | "runs on a phone" / "runs on any phone" | [interp] | Phone check (#5) not done yet | **[verify]** until check #5 |

## B. Needs a literature source: `[lit]`, all `[verify]`
| # | Claim (where) | What would source it |
|---|---|---|
| B1 | Forged for "NASA Veggie, Advanced Plant Habitat" metering water to roots in orbit (page sidebar, README table) | NASA Veggie and APH fact sheets: how water reaches the roots (Veggie plant pillows filled by crew; APH automated delivery and sensors?) |
| B2 | Forged for "soil-moisture satellites (SMAP)" | SMAP mission page (smap.jpl.nasa.gov): what it measures and its agricultural applications |
| B3 | "CROPWAT is a 1990s Windows program" (README gap section, page and README How-it-works) | FAO CROPWAT page. **Likely inaccurate, unconfirmed:** the current version is believed to be CROPWAT 8.0 for Windows, released around 2009, with earlier versions DOS-based. Needs the FAO page before anything is changed. |
| B4 | Crop table in `core.js` CROPS (Kc ini/mid/end, stage lengths, root depth, p for 10 crops) "from FAO-56" (footer: "Crop coefficients: FAO Irrigation and Drainage Paper 56") | FAO-56 Tables 11, 12 and 22, row by row. Stage lengths in Table 11 vary by region, so the README should say which rows were chosen. |
| B5 | Soil options 70 / 140 / 170 / 200 mm/m (sand, loam, clay loam, clay/compost) | FAO-56 Table 19 (θFC − θWP) |
| B6 | "Mulch cuts surface evaporation by roughly a quarter to a half" (tank note) | FAO-56 ch. 7 (mulches) or another agronomy source |
| B7 | Weather from "ECMWF, DWD, NOAA models" (footer, README credits); "forecast and ECMWF models" (How-it-works) | Open-Meteo docs (best_match model list), plus Open-Meteo licence/attribution terms (believed CC BY 4.0, unconfirmed) |
| B8 | Kc / p per crop "readily available fraction p" | FAO-56 Table 22 (same as B4) |

## C. Interpretive or unsourceable: needs Anish's call (cut, rewrite, or OK as opinion)
| # | Claim | Note |
|---|---|---|
| C1 | "Smallholders and community gardens mostly water by guesswork" (README) | No source. Rewrite as opinion or find a survey. |
| C2 | "Metering every millilitre to roots in orbit" (page sidebar) | Rhetoric. Its accuracy depends on B1 (Veggie is crew-watered by syringe, believed, unconfirmed). |
| C3 | "Water your beds by the sky's arithmetic, not by guesswork" (lede) | Tagline, [interp]. Fine as voice. |
| C4 | 80% / 2 mm effective-rain rule presented as fact | This is a model choice. Either cite it (FAO fixed-percentage method?) or call it "Rootzone's rule of thumb" like the root ramp. |
| C5 | Roof runoff 85% (not shown on page as a number) | Model choice. Cite it or note it in How-it-works. |
| C6 | "free" (meta description) | True for the code. It depends on Open-Meteo's free non-commercial tier (B7). |
| C7 | "Tools of empire turned earthward" (README) | Project voice, [interp]. |

## To do before publish
- Get B1–B8 sourced (needs WebFetch allowed for the night agent, or a daytime session).
- Anish decides C1, C2, C4 and C5, and B3 once the source is in.
