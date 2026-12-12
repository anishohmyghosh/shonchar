# Line-by-line Python port of core.js kcAt + fao56Et0, run against the locked rootzone cases.
# Used 2026-12-07 because no JS runtime was usable in the night session. NOT a substitute for
# the runner's `node check.cjs`; it checks the maths, not the JS file itself.
import json, math, sys

def kcAt(c, day):
    i, d, m, l = c['st']; ki, km, ke = c['kc']
    if day < i: return ki
    if day < i + d: return ki + (km - ki) * (day - i) / d
    if day < i + d + m: return km
    if day < i + d + m + l: return km + (ke - km) * (day - i - d - m) / l
    return ke

satVp = lambda T: 0.6108 * math.exp(17.27 * T / (T + 237.3))

def fao56Et0(o):
    tmax, tmin, u2, lat, z, J, G = o['tmax'], o['tmin'], o['u2'], o['lat'], o.get('z', 0), o['J'], o.get('G', 0)
    T = (tmax + tmin) / 2
    P = 101.3 * ((293 - 0.0065 * z) / 293) ** 5.26
    gamma = 0.665e-3 * P
    es = (satVp(tmax) + satVp(tmin)) / 2
    delta = 4098 * satVp(T) / (T + 237.3) ** 2
    if 'ea' in o: ea = o['ea']
    elif 'rhmax' in o: ea = (satVp(tmin) * o['rhmax'] / 100 + satVp(tmax) * o['rhmin'] / 100) / 2
    else: ea = satVp(o['tdew'])
    phi = math.radians(lat)
    dr = 1 + 0.033 * math.cos(2 * math.pi * J / 365)
    dec = 0.409 * math.sin(2 * math.pi * J / 365 - 1.39)
    ws = math.acos(max(-1, min(1, -math.tan(phi) * math.tan(dec))))
    Ra = 24 * 60 / math.pi * 0.0820 * dr * (ws * math.sin(phi) * math.sin(dec) + math.cos(phi) * math.cos(dec) * math.sin(ws))
    N = 24 / math.pi * ws
    Rs = o['rs'] if 'rs' in o else (0.25 + 0.5 * o['n'] / N) * Ra
    Rso = (0.75 + 2e-5 * z) * Ra
    Rnl = 4.903e-9 * ((tmax + 273.16) ** 4 + (tmin + 273.16) ** 4) / 2 * (0.34 - 0.14 * math.sqrt(ea)) * (1.35 * min(1, Rs / Rso) - 0.35)
    Rn = 0.77 * Rs - Rnl
    return (0.408 * delta * (Rn - G) + gamma * 900 / (T + 273) * u2 * (es - ea)) / (delta + gamma * (1 + 0.34 * u2))

refs = json.load(open('/Users/anishghosh/lab/locked/kimiya/refs.json'))
fns = {'kcAt': kcAt, 'fao56Et0': fao56Et0}
bad = 0
for c in refs['rootzone']:
    got = fns[c['fn']](*c['args'])
    ok = abs(got - c['expect']) <= c['tol']; bad += not ok
    print('PASS' if ok else 'FAIL', c['fn'], round(got, 4), 'expect', c['expect'], 'tol', c['tol'])
sys.exit(1 if bad else 0)
