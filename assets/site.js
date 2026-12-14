(() => {
const $ = (s, r=document) => r.querySelector(s), $$ = (s, r=document) => [...r.querySelectorAll(s)];
const NS = 'http://www.w3.org/2000/svg';
const el = (tag, a={}, p) => { const e = document.createElementNS(NS, tag); for(const k in a) e.setAttribute(k, a[k]); if(p) p.appendChild(e); return e; };
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ── stars + descent ── */
const cv = $('#stars'), cx = cv.getContext('2d'); let stars = [];
function size(){ cv.width = innerWidth*devicePixelRatio; cv.height = innerHeight*devicePixelRatio;
  stars = Array.from({length:Math.round(innerWidth*innerHeight/5000)}, () => ({x:Math.random(), y:Math.random()*.85, r:Math.random()*1.2 + .2, t:Math.random()*6})); }
size(); addEventListener('resize', size);
function drawStars(ts){
  cx.clearRect(0, 0, cv.width, cv.height);
  stars.forEach(s => { const a = .35 + .45*Math.sin(ts/1400 + s.t); cx.globalAlpha = reduce ? .6 : a; cx.fillStyle = '#f5ecd6';
    cx.beginPath(); cx.arc(s.x*cv.width, s.y*cv.height, s.r*devicePixelRatio, 0, 7); cx.fill(); });
  if(!reduce) requestAnimationFrame(drawStars);
}
requestAnimationFrame(drawStars);
const onScroll = () => { const d = Math.min(1, scrollY/Math.max(1, document.body.scrollHeight - innerHeight)); document.documentElement.style.setProperty('--d', d.toFixed(3)); };
addEventListener('scroll', onScroll, {passive:true}); onScroll();

/* ── hero arc: rocket rises, bends, lands as a seed ── */
const path = $('#arcPath'), head = $('#arcHead'), sprout = $('#sprout'), L = path.getTotalLength();
path.style.strokeDasharray = L; path.style.strokeDashoffset = L;
let t0 = null;
function arc(ts){
  if(t0 == null) t0 = ts; const T = 9000, k = ((ts - t0) % T)/T, p = Math.min(1, k/.62);
  const e = p < .5 ? 2*p*p : 1 - Math.pow(-2*p + 2, 2)/2;
  path.style.strokeDashoffset = L*(1 - e);
  const pt = path.getPointAtLength(L*e); head.setAttribute('cx', pt.x); head.setAttribute('cy', pt.y);
  head.setAttribute('opacity', p < 1 ? 1 : 0);
  const g = K(k, .62, .78); sprout.setAttribute('opacity', g); sprout.setAttribute('transform', `translate(850 560) scale(${.4 + .6*g})`);
  if(k > .9){ const f = 1 - K(k, .9, 1); path.style.opacity = f; sprout.setAttribute('opacity', f); } else path.style.opacity = 1;
  requestAnimationFrame(arc);
}
const K = (v, a, b) => Math.max(0, Math.min(1, (v - a)/(b - a)));
if(reduce){ path.style.strokeDashoffset = 0; sprout.setAttribute('opacity', 1); head.setAttribute('opacity', 0); } else requestAnimationFrame(arc);

/* ── glyphs ── */
const GLYPH = {
  orbit:'<circle cx="20" cy="20" r="5" fill="#86c47e"/><ellipse cx="20" cy="20" rx="16" ry="7" transform="rotate(-25 20 20)" fill="none" stroke="#e8b85c" stroke-width="1.6"/><circle cx="34" cy="13" r="2.4" fill="#e8b85c"/>',
  leaf:'<path d="M8 32 C8 14 20 6 33 7 C34 20 26 32 8 32Z" fill="none" stroke="#86c47e" stroke-width="1.6"/><path d="M8 32 L26 14" stroke="#86c47e" stroke-width="1.2"/>',
  sun:'<circle cx="20" cy="20" r="7" fill="#e8b85c"/><g stroke="#e8b85c" stroke-width="1.6" stroke-linecap="round"><path d="M20 4v5M20 31v5M4 20h5M31 20h5M8.7 8.7l3.5 3.5M27.8 27.8l3.5 3.5M8.7 31.3l3.5-3.5M27.8 12.2l3.5-3.5"/></g>',
  loop:'<path d="M20 6 A14 14 0 1 1 7 15" fill="none" stroke="#6fb7d6" stroke-width="1.8"/><path d="M3 11 L7 16 L12 12" fill="none" stroke="#6fb7d6" stroke-width="1.8"/><circle cx="20" cy="20" r="3" fill="#86c47e"/>',
  earth:'<path d="M6 30 L20 8 L34 30Z" fill="none" stroke="#c99a6a" stroke-width="1.6"/><path d="M6 30 L34 30" stroke="#c99a6a" stroke-width="1.6"/><path d="M11 23 L29 23" stroke="#c99a6a" stroke-width="1.2"/><path d="M15 17 L25 17" stroke="#c99a6a" stroke-width="1.2"/>',
  eye:'<path d="M4 20 C10 10 30 10 36 20 C30 30 10 30 4 20Z" fill="none" stroke="#e58fb6" stroke-width="1.6"/><circle cx="20" cy="20" r="5" fill="none" stroke="#e58fb6" stroke-width="1.6"/><circle cx="20" cy="20" r="1.8" fill="#e58fb6"/>',
  moon:'<path d="M26 6 A14 14 0 1 0 34 26 A11 11 0 1 1 26 6Z" fill="none" stroke="#9d8cf0" stroke-width="1.6"/><circle cx="12" cy="30" r="1.2" fill="#e8b85c"/><circle cx="8" cy="22" r="1" fill="#e8b85c"/>',
  wave:'<path d="M4 24 C8 12 11 30 15 18 C19 6 22 34 26 20 C29 12 32 24 36 18" fill="none" stroke="#d9774b" stroke-width="1.2" opacity=".6"/><path d="M4 22 C12 18 24 18 36 20" fill="none" stroke="#86c47e" stroke-width="2"/>',
  drop:'<path d="M20 5 C26 14 31 20 31 25 A11 11 0 0 1 9 25 C9 20 14 14 20 5Z" fill="none" stroke="#6fb7d6" stroke-width="1.6"/><path d="M15 26 A5 5 0 0 0 20 31" fill="none" stroke="#6fb7d6" stroke-width="1.4"/>',
  net:'<g stroke="#e8b85c" stroke-width="1.3" stroke-dasharray="2 2.5"><path d="M8 28 L20 10 L32 26 L8 28"/></g><circle cx="8" cy="28" r="3.2" fill="#efe8d8"/><circle cx="20" cy="10" r="3" fill="#6fb7d6"/><circle cx="32" cy="26" r="3" fill="#86c47e"/>',
};
const icon = g => `<svg viewBox="0 0 40 40" aria-hidden="true">${GLYPH[g]}</svg>`;

/* ── reveal ── */
const io = new IntersectionObserver(es => es.forEach(e => { if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }), {threshold:.15});
$$('.sec h2, .sec .big, .lens, .pole, .tl, .tool, .lin, .principles li, .closing').forEach(x => { x.classList.add('reveal'); io.observe(x); });
io.observe($('#bars'));

/* ── precedent timeline ── */
const tl = $('#timeline');
tl.innerHTML = PRECEDENTS.map(p => `<div class="tl reveal"><div class="y">${p.y}</div><div class="a">${p.a}</div><div class="ar">turned to ↓</div><div class="b">${p.b}</div></div>`).join('');
$$('.tl', tl).forEach(x => io.observe(x));
{ let down = false, sx = 0, sl = 0;
  tl.addEventListener('pointerdown', e => { down = true; sx = e.clientX; sl = tl.scrollLeft; tl.classList.add('drag'); });
  addEventListener('pointerup', () => { down = false; tl.classList.remove('drag'); });
  tl.addEventListener('pointermove', e => { if(down) tl.scrollLeft = sl - (e.clientX - sx); }); }

/* ── alembic ── */
const svg = $('#alembicSvg'), N = TOOLS.length;
const col = i => { const t = i/(N - 1); return `hsl(${255 - t*155} 65% 68%)`; };
const defs = el('defs', {}, svg);
TOOLS.forEach((t, i) => { const g = el('linearGradient', {id:'g' + i, x1:0, y1:0, x2:0, y2:1}, defs);
  el('stop', {offset:0, 'stop-color':'#9d8cf0'}, g); el('stop', {offset:.5, 'stop-color':'#e8b85c'}, g); el('stop', {offset:1, 'stop-color':'#86c47e'}, g); });
el('text', {x:500, y:22, 'text-anchor':'middle', 'font-size':11, fill:'#9d8cf0', 'letter-spacing':'3', 'font-family':'JetBrains Mono'}, svg).textContent = 'FORGED FOR ORBIT AND EMPIRE';
el('text', {x:500, y:632, 'text-anchor':'middle', 'font-size':11, fill:'#86c47e', 'letter-spacing':'3', 'font-family':'JetBrains Mono'}, svg).textContent = 'TURNED TO EARTH AND HOME';
const vessel = el('g', {}, svg);
el('path', {d:'M478,170 L478,232 C400,250 380,300 384,334 C390,402 450,436 500,436 C550,436 610,402 616,334 C620,300 600,250 522,232 L522,170', fill:'#e8b85c08', stroke:'#e8b85c', 'stroke-width':1.4, opacity:.85}, vessel);
el('path', {d:'M470,170 L530,170', stroke:'#e8b85c', 'stroke-width':2}, vessel);
el('ellipse', {cx:500, cy:470, rx:70, ry:9, fill:'none', stroke:'#d9774b', opacity:.5}, vessel);
[0,1,2].forEach(k => el('path', {d:`M${470 + k*20},492 q6,-10 0,-18 q-6,-8 0,-16`, fill:'none', stroke:'#d9774b', opacity:.5, 'stroke-width':1.3}, vessel));
const tname = el('text', {x:500, y:346, 'text-anchor':'middle', class:'tname'}, svg); tname.textContent = 'shonchar';
const paths = [], nodes = [];
TOOLS.forEach((t, i) => {
  const xt = 95 + i*(810/(N - 1)), yt = i % 2 ? 108 : 64, yb = i % 2 ? 532 : 576, o = (i - (N - 1)/2)*4.2;
  const d = `M${xt},${yt + 12} C${xt},${yt + 70} ${500 + o},120 ${500 + o},176 L${500 + o*.9},230 C${500 + o*7},300 ${500 + o*7},380 ${500 + o},434 C${500 + o},480 ${xt},${yb - 80} ${xt},${yb - 18}`;
  paths.push(el('path', {d, class:'path', stroke:`url(#g${i})`}, svg));
  const open = !ONLY_VERIFIED || VERIFIED.includes(t.id);
  const a = el('a', open ? {href:`tools/${t.id}/`, class:'node'} : {class:'node'}, svg);
  const top = el('text', {x:xt, y:yt, 'text-anchor':'middle'}, a); top.textContent = t.fromShort;
  el('circle', {cx:xt, cy:yt + 10, r:3, fill:'#9d8cf0'}, a);
  const bot = el('text', {x:xt, y:yb + 4, 'text-anchor':'middle'}, a); bot.textContent = t.toShort;
  el('circle', {cx:xt, cy:yb - 14, r:3, fill:'#86c47e'}, a);
  nodes.push(a);
  const on = () => { svg.classList.add('hl'); paths.forEach((p, j) => p.classList.toggle('on', j === i)); nodes.forEach((n, j) => n.classList.toggle('on', j === i)); tname.textContent = t.name; };
  const off = () => { svg.classList.remove('hl'); paths.forEach(p => p.classList.remove('on')); nodes.forEach(n => n.classList.remove('on')); tname.textContent = 'shonchar'; };
  [a, paths[i]].forEach(x => { x.addEventListener('mouseenter', on); x.addEventListener('mouseleave', off); x.addEventListener('focus', on); x.addEventListener('blur', off); });
});
// gentle auto-cycle until the user hovers
let cyc = 0, cycT = null, touched = false;
svg.addEventListener('mouseenter', () => { touched = true; });
const ioA = new IntersectionObserver(es => { if(es[0].isIntersecting && !cycT && !reduce) cycT = setInterval(() => { if(touched){ clearInterval(cycT); return; }
  const i = cyc++ % N; svg.classList.add('hl'); paths.forEach((p, j) => p.classList.toggle('on', j === i)); nodes.forEach((n, j) => n.classList.toggle('on', j === i)); tname.textContent = TOOLS[i].name; }, 1800); });
ioA.observe(svg);

/* ── tools ── */
const repo = id => `https://github.com/${GH_USER}/${id}`;
$('#toolGrid').innerHTML = TOOLS.map(t => `
  <article class="tool" data-who="${t.who.join(' ')}">
    <div class="tool-h">${icon(t.glyph)}<h3>${t.name}</h3></div>
    <div class="forge"><div class="f"><b>Forged for</b>${t.from}</div><span>→</span><div class="t"><b>Turned to</b>${t.to}</div></div>
    <p class="gap"><b>The gap.</b> ${t.gap}</p>
    <div class="who">${t.who.map(w => `<span>${w}</span>`).join('')}</div>
    <div class="tool-foot"><span>${t.data}</span><span>${(!ONLY_VERIFIED || VERIFIED.includes(t.id)) ? `${GH_LIVE ? `<a class="src" href="${repo(t.id)}">Repo</a> · ` : ''}<a href="tools/${t.id}/">Open the tool →</a>` : `<i style="opacity:.7">in verification</i>`}</span></div>
  </article>`).join('');
$$('.tool').forEach(x => io.observe(x));
const WHO = ['all','ecologists','planners','community','academics','builders','water'];
$('#filters').innerHTML = WHO.map((w, i) => `<button class="chip ${i ? '' : 'on'}" data-w="${w}">${w === 'all' ? 'Everyone' : w[0].toUpperCase() + w.slice(1)}</button>`).join('');
$$('#filters .chip').forEach(b => b.onclick = () => { $$('#filters .chip').forEach(x => x.classList.toggle('on', x === b));
  $$('.tool').forEach(t => t.classList.toggle('out', b.dataset.w !== 'all' && !t.dataset.who.includes(b.dataset.w))); });
if(GH_LIVE) $('#ghAll').href = `https://github.com/${GH_USER}?tab=repositories&q=shonchar`; else $('#ghAll').remove();

/* ── lineage ── */
$('#lineageList').innerHTML = LINEAGE.map(g => `<div class="lin-g"><h3>${g.g}</h3><div class="lin-row">${g.items.map(x =>
  `<a class="lin" href="${x.u}" target="_blank" rel="noopener"><b>${x.n}</b><i>${x.w}</i><span>${x.d}</span></a>`).join('')}</div></div>`).join('');
$$('.lin').forEach(x => { x.classList.add('reveal'); io.observe(x); });
})();
