// Rootzone core maths. Pure functions, no DOM. Loaded by index.html (window.KCore)
// and by Node (module.exports) for the locked reference checks.
(function (root) {
  // FAO-56 crop table used by the page. kc = [Kc ini, Kc mid, Kc end], st = stage lengths in days
  // [initial, development, mid, late], root = max root depth (m), p = depletion fraction.
  const CROPS = {
    'Tomato':        {kc:[.6,1.15,.8], st:[30,40,40,25], root:.9, p:.4},
    'Lettuce':       {kc:[.7,1.0,.95], st:[20,30,15,10], root:.4, p:.3},
    'Leafy greens':  {kc:[.7,1.0,.95], st:[20,20,15,5],  root:.4, p:.2},
    'Maize':         {kc:[.3,1.2,.35], st:[25,40,40,30], root:1.2, p:.55},
    'Beans':         {kc:[.5,1.05,.9], st:[20,30,30,10], root:.6, p:.45},
    'Squash':        {kc:[.5,.95,.75], st:[25,35,25,15], root:.8, p:.5},
    'Potato':        {kc:[.5,1.15,.75],st:[30,35,50,30], root:.5, p:.35},
    'Cassava':       {kc:[.3,.8,.3],   st:[20,40,90,60], root:.7, p:.35},
    'Peppers':       {kc:[.6,1.05,.9], st:[30,35,40,20], root:.7, p:.3},
    'Onion':         {kc:[.7,1.05,.75],st:[15,25,70,40], root:.4, p:.3},
  };

  // Single crop coefficient on a given day after planting (FAO-56 eq. 66, piecewise linear).
  function kcAt(c, day) {
    const [i, d, m, l] = c.st, [ki, km, ke] = c.kc;
    if (day < i) return ki;
    if (day < i + d) return ki + (km - ki) * (day - i) / d;
    if (day < i + d + m) return km;
    if (day < i + d + m + l) return km + (ke - km) * (day - i - d - m) / l;
    return ke;
  }

  // Fraction of max root depth reached: 30% at planting, full by end of development stage.
  // (Simplification used by the page, not an FAO-56 equation.)
  function rootFrac(c, day) {
    return Math.min(1, .3 + .7 * Math.min(1, day / (c.st[0] + c.st[1])));
  }

  const satVp = T => 0.6108 * Math.exp(17.27 * T / (T + 237.3)); // FAO-56 eq. 11, kPa

  // FAO-56 Penman-Monteith daily reference ET0 (mm/day), eq. 6 with eqs. 7-40.
  // o: tmax, tmin (°C); humidity as ea (kPa) OR rhmax+rhmin (%) OR tdew (°C);
  //    u2 (m/s at 2 m); radiation as rs (MJ/m²/day) OR n (sunshine hours);
  //    lat (deg), z (m), J (day of year), G (MJ/m²/day, default 0).
  function fao56Et0(o) {
    const { tmax, tmin, u2, lat, z = 0, J, G = 0 } = o;
    const T = (tmax + tmin) / 2;
    const P = 101.3 * Math.pow((293 - 0.0065 * z) / 293, 5.26);          // eq. 7
    const gamma = 0.665e-3 * P;                                          // eq. 8
    const es = (satVp(tmax) + satVp(tmin)) / 2;                          // eq. 12
    const delta = 4098 * satVp(T) / Math.pow(T + 237.3, 2);              // eq. 13
    let ea;
    if (o.ea != null) ea = o.ea;
    else if (o.rhmax != null && o.rhmin != null) ea = (satVp(tmin) * o.rhmax / 100 + satVp(tmax) * o.rhmin / 100) / 2; // eq. 17
    else if (o.tdew != null) ea = satVp(o.tdew);                         // eq. 14
    else throw new Error('fao56Et0: need ea, rhmax+rhmin or tdew');
    const phi = lat * Math.PI / 180;
    const dr = 1 + 0.033 * Math.cos(2 * Math.PI * J / 365);              // eq. 23
    const dec = 0.409 * Math.sin(2 * Math.PI * J / 365 - 1.39);          // eq. 24
    const ws = Math.acos(Math.max(-1, Math.min(1, -Math.tan(phi) * Math.tan(dec)))); // eq. 25
    const Ra = 24 * 60 / Math.PI * 0.0820 * dr *
      (ws * Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.sin(ws)); // eq. 21
    const N = 24 / Math.PI * ws;                                         // eq. 34
    let Rs;
    if (o.rs != null) Rs = o.rs;
    else if (o.n != null) Rs = (0.25 + 0.5 * o.n / N) * Ra;              // eq. 35
    else throw new Error('fao56Et0: need rs or n');
    const Rso = (0.75 + 2e-5 * z) * Ra;                                  // eq. 37
    const Rns = 0.77 * Rs;                                               // eq. 38
    const sigma = 4.903e-9;
    const Rnl = sigma * (Math.pow(tmax + 273.16, 4) + Math.pow(tmin + 273.16, 4)) / 2 *
      (0.34 - 0.14 * Math.sqrt(ea)) * (1.35 * Math.min(1, Rs / Rso) - 0.35); // eq. 39
    const Rn = Rns - Rnl;                                                // eq. 40
    return (0.408 * delta * (Rn - G) + gamma * 900 / (T + 273) * u2 * (es - ea)) /
      (delta + gamma * (1 + 0.34 * u2));                                 // eq. 6
  }

  // Wind at height h (m) to 2 m (FAO-56 eq. 47).
  const windTo2m = (uz, h) => uz * 4.87 / Math.log(67.8 * h - 5.42);

  // Daily root-zone water balance, exactly as the page has always run it.
  // wx: [{t, et0, rain}], today: index of today in wx, c: crop entry, age: days since planting today,
  // opts: {area m², whc mm/m, roof m², tankCap L}. Tank starts half full; roof runoff 85%; rain over 2 mm counts at 80%.
  function waterBalance(wx, today, c, age, opts) {
    const { area, whc, roof, tankCap } = opts;
    let Dr = 0, tank = tankCap / 2, dry = 0, firstDry = null; const rows = [];
    wx.forEach((w, i) => {
      const day = age - today + i, kc = day < 0 ? 0 : kcAt(c, day);
      const TAW = whc * c.root * rootFrac(c, Math.max(0, day)), RAW = c.p * TAW;
      const etc = kc * w.et0, eff = w.rain > 2 ? .8 * w.rain : 0;
      Dr = Math.max(0, Math.min(TAW, Dr + etc - eff));
      let irr = 0; if (day >= 0 && Dr > RAW) { irr = Dr; Dr = 0; }
      tank = Math.min(tankCap, tank + w.rain * roof * .85);
      const litres = irr * area;
      if (litres > 0) { const take = Math.min(tank, litres); tank -= take; if (take < litres && i >= today) { dry += litres - take; if (firstDry == null) firstDry = w.t; } }
      rows.push({ ...w, etc, eff, irr, litres, avail: TAW - Dr, TAW, RAW, tank, day });
    });
    return { rows, dry, firstDry };
  }

  const api = { CROPS, kcAt, rootFrac, satVp, fao56Et0, windTo2m, waterBalance };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.KCore = api;
})(this);
