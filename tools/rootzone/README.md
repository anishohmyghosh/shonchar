# Rootzone

> Water your beds by the sky's arithmetic, not by guesswork.

Part of [Shonchar](https://anishohmyghosh.github.io/shonchar/), tools of empire turned earthward.

| Forged for | Turned to |
|---|---|
| Metering water to roots in orbit (NASA Veggie, Advanced Plant Habitat) and SMAP | Irrigation schedules and rain-tank sizing for gardens and smallholders |

## The gap it fills

FAO's own irrigation planner, CROPWAT, is a 1990s Windows program. Smallholders and community gardens mostly water by guesswork. Rootzone runs the FAO-56 water balance on a phone with live forecasts and gives the answer in litres.

**For:** community, ecologists

## How it works

Reference evapotranspiration (ET₀) comes from Open-Meteo's FAO-56 Penman-Monteith values (forecast and ECMWF models), for the past 30 days and next 14, cross-checked against our own FAO-56 calculation.

Crop water use ETc = Kc × ET₀, where the crop coefficient Kc follows FAO-56's four growth stages for your crop and planting age.

Soil bucket: available water = soil holding (mm/m) × root depth. You water when depletion passes the crop's "readily available" fraction p, and refill to field capacity. Rain counts at 80% when over 2 mm. Root depth grows from 30% to the crop's full depth by the end of the development stage; that ramp is Rootzone's own simplification, not part of FAO-56.

FAO's own tool for this, CROPWAT, is a 1990s Windows desktop program. This runs on any phone.

## Run it

It's a single static page, with no build step and no API keys.

```sh
git clone https://github.com/anishohmyghosh/rootzone
cd rootzone
python3 -m http.server 8000   # then open http://localhost:8000
```

Files: `index.html` (the tool), `kit.css` / `kit.js` (the shared Shonchar look and helpers).

## Data and credits

Weather and FAO-56 ET₀: Open-Meteo (ECMWF, DWD, NOAA models). Crop coefficients: FAO Irrigation and Drainage Paper 56.

## License

MIT for the code. Data stays under each provider's own terms, listed above.
