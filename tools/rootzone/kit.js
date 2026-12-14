/* Shonchar tool kit: tiny shared helpers. No dependencies. */
(function(){
  const K = window.K = {};
  K.$ = (s, r=document) => r.querySelector(s);
  K.$$ = (s, r=document) => [...r.querySelectorAll(s)];
  K.fmt = (n, d=0) => (n==null||isNaN(n)) ? '–' : Number(n).toLocaleString(undefined,{maximumFractionDigits:d,minimumFractionDigits:d});
  K.clamp = (v,a,b) => Math.max(a, Math.min(b, v));
  K.status = (el, msg, kind='') => { if(!el) return; el.textContent = msg; el.className = 'k-status ' + kind; };
  K.json = async (url, opts) => { const r = await fetch(url, opts); if(!r.ok) throw new Error(r.status + ' from ' + new URL(url).host); return r.json(); };
  K.esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  /* Place search via Open-Meteo geocoding (keyless). onPick({name, lat, lon}) */
  K.placeSearch = (input, onPick) => {
    const box = document.createElement('div'); box.className = 'k-results'; box.hidden = true;
    input.parentNode.classList.add('k-search'); input.parentNode.appendChild(box);
    let t;
    input.addEventListener('input', () => {
      clearTimeout(t); const q = input.value.trim(); if(q.length < 2){ box.hidden = true; return; }
      t = setTimeout(async () => {
        const ll = q.match(/^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$/);
        if(ll){ box.innerHTML = `<button>Use ${ll[1]}, ${ll[2]}</button>`; box.hidden = false;
          box.firstChild.onclick = () => { box.hidden = true; onPick({name:`${ll[1]}, ${ll[2]}`, lat:+ll[1], lon:+ll[2]}); }; return; }
        try{
          const d = await K.json('https://geocoding-api.open-meteo.com/v1/search?count=6&name=' + encodeURIComponent(q));
          box.innerHTML = ''; (d.results||[]).forEach(p => {
            const b = document.createElement('button');
            b.textContent = [p.name, p.admin1, p.country].filter(Boolean).join(', ');
            b.onclick = () => { box.hidden = true; input.value = p.name; onPick({name:b.textContent, lat:p.latitude, lon:p.longitude}); };
            box.appendChild(b);
          });
          box.hidden = !box.children.length;
        }catch(e){ box.hidden = true; }
      }, 280);
    });
    document.addEventListener('click', e => { if(!input.parentNode.contains(e.target)) box.hidden = true; });
  };

  /* Example chips. list = [{label, ...data}], onPick(item) */
  K.examples = (el, list, onPick) => {
    el.innerHTML = '';
    list.forEach((it, i) => {
      const b = document.createElement('button'); b.className = 'k-chip'; b.textContent = it.label;
      b.onclick = () => { K.$$('.k-chip', el).forEach(x => x.classList.remove('on')); b.classList.add('on'); onPick(it); };
      el.appendChild(b);
    });
  };

  /* Range inputs with live <output> */
  K.bindRanges = (root=document, onChange) => {
    K.$$('input[type=range]', root).forEach(r => {
      const out = root.querySelector(`output[for="${r.id}"]`);
      const upd = () => { if(out) out.textContent = (r.dataset.pre||'') + r.value + (r.dataset.suf||''); };
      r.addEventListener('input', () => { upd(); onChange && onChange(r); }); upd();
    });
  };

  /* Dark Leaflet map */
  K.map = (el, center=[20,0], zoom=3) => {
    const m = L.map(el, {zoomControl:true, attributionControl:true, worldCopyJump:true}).setView(center, zoom);
    const E = 'https://server.arcgisonline.com/ArcGIS/rest/services/';
    L.tileLayer(E + 'Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}', {attribution:'Tiles © Esri, HERE, Garmin, © OpenStreetMap contributors', maxZoom:19, maxNativeZoom:16}).addTo(m);
    m.createPane('labels'); m.getPane('labels').style.zIndex = 650; m.getPane('labels').style.pointerEvents = 'none';
    L.tileLayer(E + 'Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}', {pane:'labels', maxZoom:19, maxNativeZoom:16}).addTo(m);
    return m;
  };

  /* Minimal SVG chart helpers */
  K.svg = (tag, attrs={}, parent) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for(const k in attrs) e.setAttribute(k, attrs[k]); if(parent) parent.appendChild(e); return e; };

  /* Download text as a file the viewer saves */
  K.download = (name, text, type='text/plain') => {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], {type}));
    a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  };

  /* Haversine distance in km */
  K.km = (a, b, c, d) => { const R=6371, r=Math.PI/180, dLat=(c-a)*r, dLon=(d-b)*r;
    const x = Math.sin(dLat/2)**2 + Math.cos(a*r)*Math.cos(c*r)*Math.sin(dLon/2)**2; return 2*R*Math.asin(Math.sqrt(x)); };
})();
