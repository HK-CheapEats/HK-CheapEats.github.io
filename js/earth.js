/* Earth view: start in space, fly down to the restaurant on satellite imagery, keep zooming into Street View.
   MapLibre GL (globe) + Esri World Imagery, loaded only when opened. Street View is Google's own embed. */
(function () {
'use strict';
const CFG = window.HKCE_CONFIG || {}, IMG = 'https://server.arcgisonline.com/ArcGIS/rest/services/';
const SV_ZOOM = 19.1; let map = null, el = null, place = null, timer = 0, auto = false, street = false, opener = null;
const A = () => window.HKCE_APP, t = (k, ...a) => A().t(k, ...a);
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function lib() {
  if (window.maplibregl) return Promise.resolve();
  return new Promise((ok, no) => {
    const c = document.createElement('link'); c.rel = 'stylesheet'; c.href = 'vendor/maplibre/maplibre-gl.css'; document.head.appendChild(c);
    const s = document.createElement('script'); s.src = 'vendor/maplibre/maplibre-gl.js'; s.onload = ok; s.onerror = no; document.head.appendChild(s);
  });
}
const svUrl = (lat, lng) => CFG.googleMapsKey
  ? `https://www.google.com/maps/embed/v1/streetview?key=${encodeURIComponent(CFG.googleMapsKey)}&location=${lat},${lng}&fov=80`
  : `https://www.google.com/maps?layer=c&cbll=${lat},${lng}&cbp=12,0,0,0,0&output=svembed`;
const svLink = (lat, lng) => `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${lat},${lng}`;
const $ = s => el.querySelector(s);

function shell() {
  el = document.createElement('div'); el.className = 'earth'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', t('earthT'));
  el.innerHTML = `<div class="e-map"></div><div class="e-sv" hidden></div><div class="e-flash"></div>
    <div class="e-top"><div class="e-name"><b></b><small></small></div><button class="e-x" data-e="close" aria-label="${t('earthClose')}">✕</button></div>
    <div class="e-bar"><button data-e="sky" class="on">${t('earthSky')}</button><button data-e="street">${t('earthStreet')}</button><button data-e="again">${t('earthAgain')}</button><a target="_blank" rel="noopener" data-e="g">Google Maps ↗</a></div>
    <p class="e-tip"></p>`;
  el.addEventListener('click', e => {
    const k = e.target.closest('[data-e]')?.dataset.e;
    if (k === 'close') close(); if (k === 'street') toStreet(); if (k === 'sky') toSky(); if (k === 'again') { toSky(true); fly(); }
  });
  document.body.appendChild(el); document.body.style.overflow = 'hidden';
}
function tip(x) { $('.e-tip').textContent = x; }
function target() { const c = place && (!map || !moved()) ? { lat: place.lat, lng: place.lng } : map.getCenter(); return c; }
const moved = () => { const c = map.getCenter(); return Math.hypot((c.lat - place.lat) * 111, (c.lng - place.lng) * 103) > .06; };
function setLink() { const c = target(); $('[data-e=g]').href = svLink(c.lat.toFixed(6), c.lng.toFixed(6)); }

function toStreet() {
  if (street) return; street = true; auto = false; clearTimeout(timer);
  const c = target(); setLink();
  el.classList.add('dive');
  setTimeout(() => {
    $('.e-sv').innerHTML = `<iframe title="Google Street View" src="${svUrl(c.lat.toFixed(6), c.lng.toFixed(6))}" allowfullscreen referrerpolicy="no-referrer-when-downgrade"></iframe>`;
    $('.e-sv').hidden = false; el.classList.add('sv'); el.classList.remove('dive');
    $('[data-e=sky]').classList.remove('on'); $('[data-e=street]').classList.add('on'); tip(t('earthSvNote'));
  }, calm() ? 0 : 480);
}
function toSky(quiet) {
  clearTimeout(timer); const was = street; street = false; el.classList.remove('sv', 'dive');
  $('.e-sv').hidden = true; $('.e-sv').innerHTML = ''; $('[data-e=sky]').classList.add('on'); $('[data-e=street]').classList.remove('on'); tip(t('earthTip'));
  if (was && !quiet && map) map.easeTo({ zoom: 17.2, pitch: 55, duration: calm() ? 0 : 1100 });
}
function fly() {
  if (!map) return; clearTimeout(timer);
  const to = place ? { center: [place.lng, place.lat], zoom: 17.6, pitch: 60, bearing: -24 } : { center: [114.17, 22.32], zoom: 11.4, pitch: 45, bearing: -12 };
  if (calm()) { map.jumpTo(to); return; }
  map.jumpTo({ center: [60, 18], zoom: innerWidth < 600 ? .6 : 1.5, pitch: 0, bearing: 0 });
  auto = !!place;
  timer = setTimeout(() => {
    map.flyTo({ ...to, duration: 6500, curve: 1.5, essential: true });
    map.once('moveend', () => {
      if (!auto || street) return; tip(t('earthTip'));
      timer = setTimeout(() => { if (!auto || street) return; map.easeTo({ zoom: SV_ZOOM + .5, pitch: 66, bearing: 8, duration: 2400, essential: true }); }, 1100);
    });
  }, 700);
}
async function open(id) {
  if (el) return; place = id ? A().byId(id) : null; if (id && !(place && place.lat)) return; street = false; opener = document.activeElement;
  shell(); $('.e-name b').textContent = place ? A().nm(place) : t('earthAll'); $('.e-name small').textContent = place ? A().areaName(place.area) : t('earthAllS');
  tip(t('loading')); $('.e-x').focus();
  try { await lib(); } catch { tip(t('earthFail')); return; }
  if (!el) return;
  try {
    map = new maplibregl.Map({ container: $('.e-map'), center: [60, 18], zoom: 1.5, maxZoom: 20, maxPitch: 75, attributionControl: { compact: true },
      style: { version: 8, projection: { type: 'globe' }, sky: { 'atmosphere-blend': ['interpolate', ['linear'], ['zoom'], 0, 1, 5, 1, 7, 0] },
        sources: { sat: { type: 'raster', tiles: [IMG + 'World_Imagery/MapServer/tile/{z}/{y}/{x}'], tileSize: 256, maxzoom: 19, attribution: 'Imagery © Esri, Maxar, Earthstar Geographics' },
          lab: { type: 'raster', tiles: [IMG + 'Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}'], tileSize: 256, maxzoom: 17 } },
        layers: [{ id: 'sat', type: 'raster', source: 'sat' }, { id: 'lab', type: 'raster', source: 'lab', paint: { 'raster-opacity': ['interpolate', ['linear'], ['zoom'], 3, .4, 10, .9, 13, 0] } }] } });
  } catch { tip(t('earthFail')); return; }
  map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'bottom-right');
  const stop = () => { auto = false; clearTimeout(timer); };
  ['mousedown', 'touchstart', 'wheel'].forEach(k => map.on(k, stop));
  map.on('zoomend', () => { if (!street && map.getZoom() >= SV_ZOOM) toStreet(); });
  map.on('moveend', setLink);
  map.on('load', () => {
    if (!map) return; const band = ['#1E8A4C', '#86C45E', '#E8A34B', '#E2772F', '#C2412F'];
    const ps = place ? [place] : A().all().filter(p => p.lat);
    if (place) { const m = document.createElement('div'); m.className = 'e-pin'; m.innerHTML = `<b>$${place.price}</b>`; new maplibregl.Marker({ element: m, anchor: 'bottom' }).setLngLat([place.lng, place.lat]).addTo(map); }
    else {
      map.addSource('eats', { type: 'geojson', data: { type: 'FeatureCollection', features: ps.map(p => ({ type: 'Feature', properties: { id: p.id, c: band[A().priceBand(p.price) - 1] }, geometry: { type: 'Point', coordinates: [p.lng, p.lat] } })) } });
      map.addLayer({ id: 'eats', type: 'circle', source: 'eats', paint: { 'circle-color': ['get', 'c'], 'circle-stroke-color': '#fff', 'circle-stroke-width': 2, 'circle-radius': ['interpolate', ['linear'], ['zoom'], 8, 3, 14, 8, 18, 14] } });
      map.on('click', 'eats', e => { const p = A().byId(e.features[0].properties.id); if (!p) return; stop(); place = p; $('.e-name b').textContent = A().nm(p); $('.e-name small').textContent = `${A().areaName(p.area)} · HK$${p.price}`; auto = true; map.flyTo({ center: [p.lng, p.lat], zoom: 17.8, pitch: 62, duration: calm() ? 0 : 3200 }); });
      map.on('mouseenter', 'eats', () => map.getCanvas().style.cursor = 'pointer'); map.on('mouseleave', 'eats', () => map.getCanvas().style.cursor = '');
    }
    tip(t('earthTip')); setLink(); fly();
  });
}
function close() {
  clearTimeout(timer); if (map) { map.remove(); map = null; } if (el) { el.remove(); el = null; } place = null;
  if (!document.querySelector('.ov.open')) document.body.style.overflow = ''; opener?.focus?.();
}
addEventListener('keydown', e => { if (el && e.key === 'Escape') { e.stopImmediatePropagation(); close(); } }, true);
window.HKCE_EARTH = { open, close };
})();
