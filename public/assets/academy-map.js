const SVG = 'http://www.w3.org/2000/svg';
const maxZoom = 8;
const labelOffsets = {
 CH:[-15, -20], IT:[18, 26], AT:[23, -12], FR:[-25, -7], ES:[-15, 21],
 JP:[17, 24], CN:[-16, 18], KR:[14, -13]
};
const oceans = [
 {coordinates:[-48, 4], text:'Atlantik'},
 {coordinates:[-133, 1], text:'Pazifik'},
 {coordinates:[83, -23], text:'Indischer Ozean'}
];

function svgElement(name, attributes = {}) {
 const element = document.createElementNS(SVG, name);
 for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
 return element;
}

function normalize(value) {
 return value.toLocaleLowerCase('de-CH').normalize('NFD')
  .replace(/\p{M}/gu, '').replaceAll('ß', 'ss').trim();
}

// Equal Earth, Šavrič, Patterson and Jenny (2018). Fitting parameters come from the build.
export function projectEqualEarth(lon, lat, {scale, translate}) {
 const lambda = lon * Math.PI / 180;
 const phi = lat * Math.PI / 180;
 const angle = Math.asin(Math.sqrt(3) / 2 * Math.sin(phi));
 const square = angle * angle;
 const sixth = square * square * square;
 const x = lambda * Math.cos(angle) /
  (Math.sqrt(3) / 2 * (1.340264 + 3 * -0.081106 * square + sixth * (7 * 0.000893 + 9 * 0.003796 * square)));
 const y = angle * (1.340264 - 0.081106 * square + sixth * (0.000893 + 0.003796 * square));
 return [translate[0] + scale * x, translate[1] - scale * y];
}

function readRegions(list, map) {
 return Array.from(list.querySelectorAll('a[data-map-region]')).map(anchor => {
  const {mapRegion:slug, mapIso:iso, mapLat:lat, mapLon:lon, mapTypes:rawTypes = ''} = anchor.dataset;
  const coordinates = [Number(lon), Number(lat)];
  const name = anchor.dataset.mapName || anchor.querySelector('strong,h2,h3')?.textContent.trim() || anchor.textContent.trim();
  const types = rawTypes.split('|').map(type => type.trim()).filter(Boolean);
  const intro = anchor.dataset.mapIntro || '';
  const searchable = normalize([name, slug, intro, ...types].join(' '));
  const valid = lon && lat && coordinates.every(Number.isFinite) && Math.abs(coordinates[0]) <= 180 && Math.abs(coordinates[1]) <= 90;
  return {anchor, slug, iso, name, types, intro, searchable, point:valid ? projectEqualEarth(...coordinates, map) : null};
 });
}

function popup(stage) {
 const section = document.createElement('div');
 section.className = 'academy-map-popup';
 section.hidden = true;
 const label = document.createElement('strong');
 const details = document.createElement('p');
 const link = document.createElement('a');
 const focus = document.createElement('button');
 focus.type = 'button';
 focus.textContent = 'Auf der Karte zentrieren';
 const actions = document.createElement('div');
 actions.className = 'academy-map-popup-actions';
 actions.append(link, focus);
 section.append(label, details, actions);
 stage.after(section);
 return {section, label, details, link, focus};
}

function addMarker(layer, region) {
 const marker = svgElement('g', {
  class:'academy-map-marker', role:'button', tabindex:'0',
  'aria-label':region.name, 'aria-pressed':'false', 'data-map-marker':region.slug
 });
 const [dx, dy] = labelOffsets[region.iso] || [14, -13];
 const line = svgElement('line', {x1:0, y1:0, x2:dx * .78, y2:dy * .78});
 const accessibleHit = svgElement('circle', {r:14, class:'academy-map-marker-hit'});
 const ring = svgElement('circle', {r:8.5, class:'academy-map-marker-ring'});
 const pin = svgElement('circle', {r:4.1, class:'academy-map-marker-pin'});
 const label = svgElement('text', {x:dx, y:dy, 'text-anchor':dx < 0 ? 'end' : 'start', 'dominant-baseline':'central', 'aria-hidden':'true'});
 label.textContent = region.name;
 marker.append(line, accessibleHit, ring, pin, label);
 layer.append(marker);
 return marker;
}

function renderWorld(svg, map, regionIsos) {
 const layer = svgElement('g', {'aria-hidden':'true'});
 layer.append(svgElement('path', {class:'academy-map-water', d:map.sphere}));
 const land = svgElement('g');
 const pathsByIso = new Map();
 for (const [iso, pathData] of map.countries) {
  const path = svgElement('path', {d:pathData, class:'academy-map-land'});
  if (regionIsos.has(iso)) {
   path.dataset.mapCountry = iso;
   if (!pathsByIso.has(iso)) pathsByIso.set(iso, []);
   pathsByIso.get(iso).push(path);
  }
  land.append(path);
 }
 layer.append(land, svgElement('path', {class:'academy-map-grid', d:map.graticule}));
 svg.append(layer);
 return {layer, pathsByIso};
}

function setup(root, map) {
 const stage = root.querySelector('[data-map-stage]');
 const list = root.querySelector('[data-map-regions]');
 if (!stage || !list) return;
 const regions = readRegions(list, map);
 if (!regions.length) return;

 const search = root.querySelector('[data-map-search]');
 const filter = root.querySelector('[data-map-filter]');
 const status = root.querySelector('[data-map-status]');
 const zoomIn = root.querySelector('[data-map-zoom-in]');
 const zoomOut = root.querySelector('[data-map-zoom-out]');
 const reset = root.querySelector('[data-map-reset]');
 for (const control of [search, filter, zoomIn, zoomOut, reset]) {
  if (control) control.disabled = false;
 }
 const svg = svgElement('svg', {'aria-label':'Weltkarte der Essigregionen', role:'group'});
 const regionIsos = new Set(regions.map(region => region.iso));
 const regionBySlug = new Map(regions.map(region => [region.slug, region]));
 const {layer:world, pathsByIso} = renderWorld(svg, map, regionIsos);
 const annotations = svgElement('g', {class:'academy-map-oceans', 'aria-hidden':'true'});
 const oceanLabels = oceans.map(({coordinates, text}) => {
  const label = svgElement('text', {'text-anchor':'middle'});
  label.textContent = text;
  annotations.append(label);
  return {label, point:projectEqualEarth(...coordinates, map)};
 });
 const markerLayer = svgElement('g');
 const markers = new Map(regions.filter(region => region.point)
  .map(region => [region.slug, addMarker(markerLayer, region)]));
 svg.append(annotations, markerLayer);
 stage.replaceChildren(svg);
 stage.tabIndex = 0;
 stage.setAttribute('aria-label', 'Interaktive Karte. Pfeiltasten verschieben die Ansicht. Plus und Minus ändern den Zoom.');
 stage.dataset.mapReady = 'true';
 const preview = popup(stage);

 let width = 1;
 let height = 1;
 let zoom = 1;
 let pan = [0, 0];
 let selected = null;
 let visible = new Set(regions);
 let repaint = 0;
 const pointers = new Map();

 function scale() {
  return Math.min(width / map.width, height / map.height) * zoom;
 }

 function origin(currentScale) {
  return [(width - map.width * currentScale) / 2 + pan[0], (height - map.height * currentScale) / 2 + pan[1]];
 }

 function clampPan() {
  const currentScale = scale();
  const maxX = Math.max(width * .23, (map.width * currentScale - width) / 2 + width * .23);
  const maxY = Math.max(height * .23, (map.height * currentScale - height) / 2 + height * .23);
  pan = [Math.max(-maxX, Math.min(maxX, pan[0])), Math.max(-maxY, Math.min(maxY, pan[1]))];
 }

 function paint() {
  repaint = 0;
  const currentScale = scale();
  const [left, top] = origin(currentScale);
  world.setAttribute('transform', 'translate(' + left + ' ' + top + ') scale(' + currentScale + ')');
  for (const {label, point:[x, y]} of oceanLabels) {
   label.setAttribute('x', left + x * currentScale);
   label.setAttribute('y', top + y * currentScale);
  }
  for (const region of regions) {
   if (!region.point) continue;
   const x = left + region.point[0] * currentScale;
   const y = top + region.point[1] * currentScale;
   const marker = markers.get(region.slug);
   marker.setAttribute('transform', 'translate(' + x + ' ' + y + ')');
   const inView = x > -3 && x < width + 3 && y > -3 && y < height + 3;
   marker.classList.toggle('academy-map-inactive', !visible.has(region) || !inView);
   marker.setAttribute('tabindex', visible.has(region) && inView ? '0' : '-1');
  }
  if (zoomIn) zoomIn.disabled = zoom >= maxZoom;
  if (zoomOut) zoomOut.disabled = zoom <= 1;
 }

 function schedulePaint() {
  if (!repaint) repaint = requestAnimationFrame(paint);
 }

 function measure() {
  const bounds = stage.getBoundingClientRect();
  width = Math.max(bounds.width, 1);
  height = Math.max(bounds.height, 1);
  svg.setAttribute('viewBox', '0 0 ' + width + ' ' + height);
  clampPan();
  schedulePaint();
 }

 function zoomAt(target, x = width / 2, y = height / 2) {
  const oldScale = scale();
  const [left, top] = origin(oldScale);
  zoom = Math.max(1, Math.min(maxZoom, target));
  const newScale = scale();
  pan = [
   x - (x - left) / oldScale * newScale - (width - map.width * newScale) / 2,
   y - (y - top) / oldScale * newScale - (height - map.height * newScale) / 2
  ];
  clampPan();
  schedulePaint();
 }

 function select(region) {
  selected = region;
  for (const item of regions) {
   const isSelected = item === region;
   const marker = markers.get(item.slug);
   if (marker) {
    marker.setAttribute('aria-pressed', String(isSelected));
    marker.classList.toggle('academy-map-selected', isSelected);
   }
  }
  for (const [iso, paths] of pathsByIso) {
   for (const path of paths) path.classList.toggle('academy-map-selected', region?.iso === iso);
  }
  preview.section.hidden = !region;
  if (!region) return;
  preview.label.textContent = region.name;
  preview.details.textContent = region.intro || region.types.join(' · ');
  preview.details.hidden = !preview.details.textContent;
  preview.link.href = region.anchor.href;
  preview.link.textContent = 'Region entdecken';
  preview.link.setAttribute('aria-label', 'Region entdecken – ' + region.name);
  preview.focus.hidden = !region.point;
 }

 function filterRegions() {
  const query = normalize(search?.value || '');
  const type = normalize(filter?.value || '');
  visible = new Set(regions.filter(region =>
   (!query || query.split(/\s+/).every(word => region.searchable.includes(word))) &&
   (!type || type === 'alle' || region.types.some(tag => normalize(tag) === type))
  ));
  const visibleIsos = new Set(Array.from(visible, region => region.iso));
  for (const region of regions) {
   const listItem = region.anchor.parentElement;
   (listItem?.localName === 'li' ? listItem : region.anchor).toggleAttribute('hidden', !visible.has(region));
  }
  for (const [iso, paths] of pathsByIso) {
   for (const path of paths) path.classList.toggle('academy-map-highlight', visibleIsos.has(iso));
  }
  if (!visible.has(selected)) select(visible.values().next().value || null);
  if (status) status.textContent = visible.size === 1 ? '1 passende Region' : visible.size + ' passende Regionen';
  schedulePaint();
 }

 function centerSelected() {
  if (!selected?.point) return;
  zoom = Math.max(zoom, 3.2);
  const currentScale = scale();
  const [x, y] = selected.point;
  pan = [(map.width / 2 - x) * currentScale, (map.height / 2 - y) * currentScale];
  clampPan();
  schedulePaint();
 }

 function resetView() {
  zoom = 1;
  pan = [0, 0];
  const first = regions.find(region => region.iso === 'CH' && visible.has(region)) || visible.values().next().value;
  select(first || null);
  schedulePaint();
 }

 function chooseByEvent(event) {
  const target = event.target.closest('[data-map-marker], [data-map-country].academy-map-highlight');
  const region = target?.dataset.mapMarker
   ? regionBySlug.get(target.dataset.mapMarker)
   : regions.find(item => item.iso === target?.dataset.mapCountry && visible.has(item));
  if (!region || !visible.has(region)) return;
  select(region);
  if (status) status.textContent = region.name + ' ausgewählt';
 }

 search?.addEventListener('input', filterRegions);
 filter?.addEventListener('change', filterRegions);
 preview.focus.addEventListener('click', centerSelected);
 zoomIn?.addEventListener('click', () => zoomAt(zoom * 1.45));
 zoomOut?.addEventListener('click', () => zoomAt(zoom / 1.45));
 reset?.addEventListener('click', resetView);
 stage.addEventListener('click', chooseByEvent);
 stage.addEventListener('keydown', event => {
  if (event.target.closest('[data-map-marker]') && (event.key === 'Enter' || event.key === ' ')) {
   event.preventDefault();
   chooseByEvent(event);
   return;
  }
  if (event.target !== stage) return;
  const shifts = {ArrowLeft:[42, 0], ArrowRight:[-42, 0], ArrowUp:[0, 42], ArrowDown:[0, -42]};
  const shift = shifts[event.key];
  if (shift) {
   pan = [pan[0] + shift[0], pan[1] + shift[1]];
   clampPan();
   schedulePaint();
  } else if (event.key === '+' || event.key === '=') zoomAt(zoom * 1.45);
  else if (event.key === '-') zoomAt(zoom / 1.45);
  else if (event.key === 'Home') resetView();
  else return;
  event.preventDefault();
 });
 stage.addEventListener('wheel', event => {
  if (!event.ctrlKey) return;
  event.preventDefault();
  const bounds = stage.getBoundingClientRect();
  zoomAt(zoom * Math.exp(-event.deltaY * .008), event.clientX - bounds.left, event.clientY - bounds.top);
 }, {passive:false});
 stage.addEventListener('dblclick', event => {
  if (event.target.closest('[data-map-marker]')) return;
  const bounds = stage.getBoundingClientRect();
  zoomAt(zoom * 1.45, event.clientX - bounds.left, event.clientY - bounds.top);
 });
 stage.addEventListener('pointerdown', event => {
  if (event.button !== 0 || event.target.closest('[data-map-marker]')) return;
  pointers.set(event.pointerId, [event.clientX, event.clientY]);
 });
 stage.addEventListener('pointermove', event => {
  const previous = pointers.get(event.pointerId);
  if (!previous) return;
  if (event.pointerType === 'mouse' && event.buttons === 0) {
   pointers.delete(event.pointerId);
   return;
  }
  const now = [event.clientX, event.clientY];
  const other = Array.from(pointers.entries()).find(([id]) => id !== event.pointerId)?.[1];
  if (other) {
   const bounds = stage.getBoundingClientRect();
   const oldDistance = Math.hypot(previous[0] - other[0], previous[1] - other[1]);
   const distance = Math.hypot(now[0] - other[0], now[1] - other[1]);
   const x = (now[0] + other[0]) / 2 - bounds.left;
   const y = (now[1] + other[1]) / 2 - bounds.top;
   if (oldDistance > 0) zoomAt(zoom * distance / oldDistance, x, y);
  }
  pan = [
   pan[0] + (now[0] - previous[0]) / (other ? 2 : 1),
   pan[1] + (now[1] - previous[1]) / (other ? 2 : 1)
  ];
  if (!stage.hasPointerCapture(event.pointerId) && Math.hypot(now[0] - previous[0], now[1] - previous[1]) > 2) {
   stage.setPointerCapture(event.pointerId);
  }
  pointers.set(event.pointerId, now);
  clampPan();
  schedulePaint();
 });
 for (const eventName of ['pointerup', 'pointercancel', 'lostpointercapture', 'pointerleave']) {
  stage.addEventListener(eventName, event => pointers.delete(event.pointerId));
 }
 new ResizeObserver(measure).observe(stage);
 resetView();
 filterRegions();
 measure();
}

if (typeof document !== 'undefined') {
 for (const root of document.querySelectorAll('[data-academy-map]')) {
  import('./academy-map-data.js').then(({default:map}) => setup(root, map)).catch(() => {
   const status = root.querySelector('[data-map-status]');
   const stage = root.querySelector('[data-map-stage]');
   if (status) status.textContent = 'Die grafische Karte ist derzeit nicht verfügbar. Die Regionenliste führt zu allen Einträgen.';
   if (stage) stage.hidden = true;
   for (const control of root.querySelectorAll('[data-map-zoom-in], [data-map-zoom-out], [data-map-reset], [data-map-search], [data-map-filter]')) control.disabled = true;
  });
 }
}
