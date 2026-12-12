# Rootzone verification
Last updated: 2026-12-07

| # | Check | Status | Evidence |
|---|---|---|---|
| 1 | Core maths out of the page | done | `core.js`, `index.html` loads it via `<script src="core.js">` |
| 2 | Maths check (locked cases) | **PASS 7/7** (runner) | `~/lab/verify/kimiya/2026-12-07.json` |
| 3 | Data check (Open-Meteo sample + ET₀ recompute) | PASS with caveat | `verify/et0-agreement-2026-12-07.json` |
| 4 | Claims check | **partial**: claims listed and tagged; in-repo claims OK; 8 `[lit]` claims `[verify]` (web fetch denied 2026-12-08) | `CLAIMS.md` |
| 5 | Phone check | todo | |
| 6 | Reviews | todo | |

## 2026-12-07: core.js extraction
- `core.js` exports `CROPS`, `kcAt`, `rootFrac`, `satVp`, `fao56Et0`, `windTo2m`, `waterBalance` (UMD wrapper as specified).
- `kcAt` and the water-balance loop were moved verbatim from `index.html`. The only change is `K.clamp(x,0,TAW)`, now inlined as `Math.max(0, Math.min(TAW, x))`, which is the same expression as `kit.js` line 7.
- `fao56Et0` is new. The page never computed ET₀ itself; it uses Open-Meteo's `et0_fao_evapotranspiration`. It implements FAO-56 eq. 6 with eqs. 7–40 (each line is tagged with its equation number), accepts `ea`, `rhmax/rhmin` or `tdew` for humidity and `rs` or `n` for radiation, and caps Rs/Rso at 1. Its job is the check #3 recompute.
- **Not executed tonight.** The night session had no usable JS runtime: `node` isn't on PATH, and `osascript`, `jsc` and Playwright all asked for approval that a non-interactive run can't get. Even `python3` asked, so the line-by-line port in `verify/port_check.py` was written but never run. Correctness rests on the runner's `node check.cjs` verdict and on code review. Page behaviour is unchanged by inspection only, not by a browser run.

## Found while reading (for later checks)
- The "How it works" text (page + README) says ET₀ "is computed with the FAO-56 Penman-Monteith equation". It is computed by **Open-Meteo**, not by this tool. Anish's call on wording (claims check).
- `tools/rootzone/README.md` says "**Live demo:** https://anishohmyghosh.github.io/rootzone/", but nothing is published. Same issue as the top-level README lead.
- `rootFrac` (30% root depth at planting, linear to 100% by end of development) is a simplification, not an FAO-56 equation. The README doesn't say so.
- `scripts/publish.sh` copies whole tool folders (`cp -R`), so `verify/`, `VERIFY.md` and `CLAIMS.md` would be published too. Decide whether that's wanted (it is arguably good, since it shows the evidence).

## Data check — 2026-12-07 (daytime session) — PASS with caveat
Recomputed ET₀ with `core.js` `fao56Et0` from Open-Meteo's raw daily ERA5 variables (Tmax/Tmin, RHmax/RHmin, 10 m mean wind scaled to 2 m with FAO-56 eq. 47, shortwave sum) and compared with Open-Meteo's own `et0_fao_evapotranspiration` for all of 2025 at the 8 example-style sites (2,920 days).
Evidence: `verify/et0-agreement-2026-12-07.json`.
| Site | R² | RMSE mm/d | bias mm/d |
|---|---|---|---|
| Havana | 0.945 | 0.261 | +0.166 |
| Nairobi | 0.979 | 0.160 | −0.009 |
| Dakar | 0.935 | 0.190 | +0.123 |
| Detroit | 0.985 | 0.230 | +0.001 |
| Chennai | 0.921 | 0.330 | +0.219 |
| Phoenix | 0.966 | 0.419 | −0.342 |
| Reykjavik | 0.959 | 0.174 | +0.041 |
| Lima | 0.980 | 0.108 | −0.061 |
Caveat [interp]: Open-Meteo sums an hourly ET₀; ours is the daily FAO-56 form, so small biases are expected (largest in hot, dry Phoenix). Units (mm/day), time zone (auto) and gaps (0 missing days) check out.
