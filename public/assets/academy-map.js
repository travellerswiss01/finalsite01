const SVG = 'http://www.w3.org/2000/svg';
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
  const {mapPlace:place = '', mapNote:note = ''} = anchor.dataset;
  const searchable = normalize([name, slug, intro, place, note, ...types].join(' '));
  const valid = lon && lat && coordinates.every(Number.isFinite) && Math.abs(coordinates[0]) <= 180 && Math.abs(coordinates[1]) <= 90;
  return {anchor, slug, iso, name, types, intro, place, note, searchable, point:valid ? projectEqualEarth(...coordinates, map) : null};
 });
}

// Projected bounds include room for lettering. The actual places stay at their
// geographic coordinates. A new region outside these windows opens in the atlas.
const views = {
 europa:  {center:[614,115], span:[102,88], codes:['CH','IT','AT','FR','ES'], name:'Europa'},
 ostasien:{center:[977,153], span:[83,68], codes:['JP','CN','KR'], name:'Ostasien'},
 welt:    {center:[600,300], span:[1200,600], codes:[], name:'Welt'}
};
const directions = {
 CH:[-18,-56], FR:[-44,34], IT:[30,44], AT:[29,-34], ES:[41,-34],
 JP:[40,28], CN:[-47,-22], KR:[15,-38], europa:[-64,-10], ostasien:[-40,37]
};
const continent = region => Object.keys(views).find(key => views[key].codes.includes(region.iso)) || 'welt';

function renderWorld(svg, map, regions) {
 const layer = svgElement('g', {'aria-hidden':'true'});
 layer.append(svgElement('path', {class:'academy-map-water', d:map.sphere}));
 const paths = new Map(), unnamed = [];
 for (const [iso,d] of map.countries) {
  const path = svgElement('path', {d, class:'academy-map-land'});
  layer.append(path);
  if (!iso) unnamed.push(path);
  else if (!paths.has(iso)) paths.set(iso,path);
 }
 layer.append(svgElement('path', {class:'academy-map-grid', d:map.graticule}));
 svg.append(layer);
 // Some Natural Earth map units, including metropolitan France, have no ISO field.
 for (const region of regions) {
  const {iso,point} = region;
  if (!paths.has(iso) && point) {
   const path = unnamed.find(p => p.isPointInFill?.(new DOMPoint(...point)));
   if (path) paths.set(iso,path);
  }
  const path = paths.get(iso);
  if (path) path.dataset.mapCountry = iso;
 }
 return {layer, paths};
}

function addMarker(svg, place, group = false) {
 const {name, slug} = place;
 const g = svgElement('g', {
  class:'academy-map-marker', role:'button', tabindex:'-1',
  'aria-label':group ? name+' vergrössern' : name,
  ...(group ? {'data-map-group':slug} : {'data-map-marker':slug,'aria-pressed':'false'})
 });
 const stem = svgElement('line');
 const hit = svgElement('rect', {class:'atlas-hit', height:44, y:-22});
 const paper = svgElement('rect', {class:'atlas-tag',height:27,y:-13.5,rx:3});
 const text = svgElement('text', {'text-anchor':'middle', 'aria-hidden':'true',dy:'.345em'});
 text.textContent = name;
 const label = svgElement('g');
 label.append(hit, paper, text);
 g.append(stem,svgElement('circle',{r:13,class:'atlas-hit'}),
  svgElement('circle',{r:10,class:'atlas-halo'}),
  svgElement('circle',{r:5.5,class:'academy-map-marker-pin'}),label);
 svg.append(g);
 return {g,stem,hit,paper,text,label,place};
}

function arrange(items, width, height, inWorld) {
 const used = [inWorld && matchMedia('(max-width:620px)').matches
  ? {x:width-50,y:height-28,w:100,h:51} : {x:width-31,y:height-57,w:55,h:103}];
 if (!inWorld) used.push({x:36,y:41,w:57,h:66});
 const overlaps = (a,b) => Math.abs(a.x-b.x)<(a.w+b.w)/2+3 && Math.abs(a.y-b.y)<(a.h+b.h)/2+1;
 for (const item of items) {
  const {label,stem,w,place,x,y} = item;
  const [dx,dy] = directions[place.iso || place.slug] || [0,-40];
  const options = [[dx,dy],[-w/2-15,-10],[0,-42],[0,42],[-w/2-18,0],[w/2+18,0],[dx,-dy],[-dx,dy],
   [-42,-58],[42,58],[-42,58],[42,-58],[0,-80],[0,80]];
  let spot;
  for (const [a,b] of options) {
   const box = {x:Math.max(w/2+8,Math.min(width-w/2-8,x+a)), y:Math.max(23,Math.min(height-23,y+b)), w, h:44};
   if (used.some(block=>overlaps(box,block))) continue;
   if (items.some(pin=>overlaps(box,{x:pin.x,y:pin.y,w:19,h:18}))) continue;
   spot=box;
   break;
  }
  label.style.display = stem.style.display = spot ? '' : 'none';
  if (!spot) continue;
  used.push(spot);
  label.setAttribute('transform','translate('+(spot.x-x)+' '+(spot.y-y)+')');
  stem.setAttribute('x2',spot.x-x);
  stem.setAttribute('y2',spot.y-y);
 }
}

function setup(root, map) {
 const get = selector => root.querySelector(selector);
 const stage = get('[data-map-stage]');
 const list = get('[data-map-regions]');
 if (!stage || !list) return;
 const regions = readRegions(list, map);
 if (!regions.length) return;
 const search = get('[data-map-search]'), filter = get('[data-map-filter]');
 const status = get('[data-map-status]'), zoomIn = get('[data-map-zoom-in]'), zoomOut = get('[data-map-zoom-out]');
 const tabs = [...root.querySelectorAll('[data-map-view]')];
 const previous = get('[data-map-prev]'), next = get('[data-map-next]');
 const popup = get('.academy-map-popup');
 const photo = get('.ac-map-photo'), credit = get('[data-map-credit]');
 const svg = svgElement('svg', {'aria-label':'Essigregionen',role:'group'});
 stage.replaceChildren(svg);
 const {layer:world,paths} = renderWorld(svg,map,regions);
 const markers = regions.filter(r=>r.point).map(r=>addMarker(svg,r));
 const groups = ['europa','ostasien'].map(slug=>addMarker(svg,{slug, name:views[slug].name},true));
 const all = [...markers,...groups];

 let width=1, height=1, zoom=1, pan=[0,0], selected, visible=regions, view='europa';
 let repaint=0, custom=false;
 const pointers = new Map();
 const maxZoom = 50;
 const base = () => Math.min(width/map.width, height/map.height);
 const scale = () => base()*zoom;
 const origin = k => [(width-map.width*k)/2+pan[0], (height-map.height*k)/2+pan[1]];
 const members = key => visible.filter(r=>continent(r)===key);

 function clampPan() {
  const k=scale();
  pan = pan.map((v,i)=>{
   const max = Math.max(0, ((i?map.height:map.width)*k-(i?height:width))/2);
   return Math.min(max,Math.max(-max,v));
  });
 }

 function paint() {
  repaint=0;
  const k=scale();
  const [left,top]=origin(k);
  world.setAttribute('transform','translate('+left+' '+top+') scale('+k+')');
  const active=[];
  for (const item of all) {
   const {place,g}=item;
   const group = g.dataset.mapGroup;
   const cluster = group && members(group).filter(r=>r.point);
   const point = group ? (cluster.includes(selected)?selected:cluster[0])?.point : place.point;
   const shown = point && (group ? k<1.94 && cluster.length>1 :
    visible.includes(place) && (k>=1.94 || continent(place)==='welt' || members(continent(place)).length<2));
   const x=left+(point?.[0]||0)*k, y=top+(point?.[1]||0)*k;
   const inside = Boolean(shown && x>=6 && x<=width-6 && y>=6 && y<=height-6);
   g.classList.toggle('academy-map-inactive', !inside);
   g.setAttribute('tabindex',inside?'0':'-1');
   if (!inside) continue;
   item.x=x; item.y=y;
   g.setAttribute('transform','translate('+x+' '+y+')');
   if (group) g.classList.toggle('is-current',cluster.includes(selected));
   active.push(item);
  }
  arrange(active, width, height, view==='welt');
  zoomIn.disabled=zoom>=maxZoom;
  zoomOut.disabled=zoom<=1;
  stage.classList.toggle('is-zoomed',custom && zoom>1);
 }

 function schedulePaint() {
  if (!repaint) repaint=requestAnimationFrame(paint);
 }

 function center(point,k) {
  zoom = Math.min(maxZoom,Math.max(1,k/base()));
  pan = [(map.width/2-point[0])*scale(), (map.height/2-point[1])*scale()];
  clampPan();
  schedulePaint();
 }

 function fit() {
  const {span, center:mid}=views[view];
  const k=Math.min(width/span[0],height/span[1]);
  center(mid,view==='welt'?base():k);
  custom=false;
 }

 function measure() {
  const old=scale(), [x,y]=origin(old);
  const middle=[(width/2-x)/old,(height/2-y)/old];
  width=Math.max(1,stage.clientWidth);
  height=Math.max(1,stage.clientHeight);
  svg.setAttribute('viewBox','0 0 '+width+' '+height);
  for (const m of all) m.label.style.display='';
  for (const m of all) m.w=Math.ceil(m.text.getComputedTextLength())+16;
  for (const m of all) for (const el of [m.paper,m.hit]) {
   el.setAttribute('width',m.w);
   el.setAttribute('x',-m.w/2);
  }
  if (custom) center(middle,base()*zoom);
  else fit();
 }

 function zoomAt(target, x=width/2, y=height/2) {
  if (target<=1) { showView('welt'); return; }
  const k=scale(), [left,top]=origin(k);
  const newK=base()*Math.min(maxZoom,Math.max(1,target));
  custom=true;
  center([(x-left)/k+(width/2-x)/newK,(y-top)/k+(height/2-y)/newK],newK);
 }

 function select(region) {
  selected=region;
  for (const m of markers) m.g.setAttribute('aria-pressed', String(m.place===region));
  for (const [iso,path] of paths) {
   if (!path.dataset.mapCountry) continue;
   path.classList.toggle('academy-map-selected',region?.iso===iso);
   path.classList.toggle('academy-map-highlight',visible.some(r=>r.iso===iso));
  }
  popup.hidden=!region;
  photo.replaceChildren();
  credit.replaceChildren();
  if (region) {
   popup.querySelector('strong').textContent=region.name;
   const place=popup.querySelector('small');
   place.textContent=region.place;
   place.hidden=!region.place;
   popup.querySelector('p').textContent=region.note || region.intro || region.types.join(' · ');
   const link=popup.querySelector('a');
   link.href=region.anchor.href;
   link.setAttribute('aria-label','Region entdecken – '+region.name);
   const fragment=region.anchor.nextElementSibling?.content?.cloneNode(true);
   const img=fragment?.querySelector('img');
   photo.hidden=!img;
   if (img) {
    img.addEventListener('error',()=>{ if (img.parentElement===photo) photo.hidden=true; },{once:true});
    photo.append(img);
    const caption=fragment.querySelector('figcaption');
    if (caption) credit.append('Foto · ',...caption.childNodes);
   }
  }
  previous.disabled=next.disabled=visible.length<=1;
  status.textContent=!visible.length?'Keine Treffer. Ändere die Suche oder lösche den Filter.':
   (visible.length===1?'1 Region':visible.length+' Regionen')+(region?' · '+region.name:'');
  schedulePaint();
 }

 function showView(key, region) {
  view=key;
  custom=false;
  root.dataset.view=key;
  for (const tab of tabs) tab.setAttribute('aria-pressed',String(tab.dataset.mapView===key));
  const pool=key==='welt'?visible:members(key);
  const chosen=region || (pool.includes(selected)?selected:pool[0]);
  if (selected!==chosen) select(chosen);
  measure();
 }

 function filterRegions() {
  const query=normalize(search.value), type=normalize(filter.value);
  visible=regions.filter(region=>
   (!query || query.split(/\s+/).every(word=>region.searchable.includes(word))) &&
   (!type || region.types.some(t=>normalize(t)===type)));
  for (const region of regions) region.anchor.parentElement.hidden=!visible.includes(region);
  for (const tab of tabs) tab.disabled=tab.dataset.mapView!=='welt' && !members(tab.dataset.mapView).length;
  get('.ac-map-refine').classList.toggle('filtered',Boolean(query||type));
  get('.ac-map-book').hidden=!visible.length;
  const chosen=visible.includes(selected)?selected:visible.find(r=>r.iso==='CH') || visible[0];
  get('h2').hidden=!visible.length;
  get('h2').textContent=(query||type)?'Passende Regionen':'Alle Regionen';
  select(chosen);
  showView(chosen ? continent(chosen) : 'welt', chosen);
 }
 function browse(step) {
  const region=visible[(visible.indexOf(selected)+step+visible.length)%visible.length];
  if (region) showView(continent(region),region);
 }
 function chooseByEvent(event) {
  const target=event.target.closest('[data-map-group], [data-map-marker], [data-map-country].academy-map-highlight');
  if (!target) return;
  const {mapGroup,mapMarker,mapCountry}=target.dataset;
  if (mapGroup) {
   showView(mapGroup);
   if (event.type==='keydown') requestAnimationFrame(()=>markers.find(m=>m.place===selected)?.g.focus({preventScroll:true}));
   return;
  }
  const region=visible.find(r=>mapMarker?r.slug===mapMarker:r.iso===mapCountry);
  if (region) {
   if (view==='welt' && continent(region)!=='welt') showView(continent(region),region);
   else select(region);
  }
 }

 get('[data-map-tools]').hidden=get('.ac-map-zoom').hidden=false;
 search.disabled=filter.disabled=false;
 stage.tabIndex=0;
 stage.dataset.mapReady='true';
 stage.setAttribute('aria-label','Interaktive Karte. Pfeiltasten verschieben, Plus und Minus zoomen, Pos1 zeigt die Welt.');
 for (const tab of tabs) tab.addEventListener('click',()=>showView(tab.dataset.mapView));
 search.addEventListener('input', filterRegions);
 filter.addEventListener('change', filterRegions);
 get('[data-map-clear]').addEventListener('click',()=>{
  search.value=filter.value='';
  filterRegions();
  search.focus();
 });
 next.addEventListener('click',()=>browse(1));
 previous.addEventListener('click',()=>browse(-1));
 zoomIn.addEventListener('click',()=>zoomAt(zoom*1.45));
 zoomOut.addEventListener('click',()=>zoomAt(zoom/1.45));
 stage.addEventListener('click',chooseByEvent);
 stage.addEventListener('keydown',event=>{
  if (event.target.closest('[data-map-marker],[data-map-group]') && ['Enter',' '].includes(event.key)) {
   event.preventDefault();
   chooseByEvent(event);
   return;
  }
  if (event.target!==stage) return;
  const shift={ArrowLeft:[42,0],ArrowRight:[-42,0],ArrowUp:[0,42],ArrowDown:[0,-42]}[event.key];
  if (shift) {
   custom=true;
   pan=[pan[0]+shift[0],pan[1]+shift[1]];
   clampPan();
   schedulePaint();
  } else if (event.key==='+' || event.key==='=') zoomAt(zoom*1.45);
  else if (event.key==='-') zoomAt(zoom/1.45);
  else if (event.key==='Home') showView('welt');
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
  if (event.target.closest('[data-map-marker],[data-map-group]')) return;
  const bounds = stage.getBoundingClientRect();
  zoomAt(zoom * 1.45, event.clientX - bounds.left, event.clientY - bounds.top);
 });
 stage.addEventListener('pointerdown', event => {
  if (event.button !== 0 || event.target.closest('[data-map-marker],[data-map-group]')) return;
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
  custom=true;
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
 document.fonts?.ready.then(measure);
 filterRegions();
}

if (typeof document !== 'undefined') {
 for (const root of document.querySelectorAll('[data-academy-map]')) {
  import('./academy-map-data.js').then(({default:map}) => setup(root, map)).catch(() => {
   root.querySelector('[data-map-status]').textContent='Die Karte konnte nicht geladen werden. Wähle unten eine Region.';
   for (const el of root.querySelectorAll('.ac-map-book,[data-map-tools]')) el.hidden=true;
   for (const li of root.querySelectorAll('[data-map-regions] li')) li.hidden=false;
  });
 }
}
