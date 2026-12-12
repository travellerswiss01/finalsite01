export const academyContentHandles = {
  lexicon:'akademie-redaktion-lexikon', magazine:'akademie-redaktion-magazin', regions:'akademie-redaktion-regionen',
  manufacturers:'akademie-redaktion-manufakturen', profiles:'akademie-redaktion-profile',
};

export const academyContentQuery = `query AcademyEditorial @inContext(country: CH, language: DE) {
  ${Object.entries(academyContentHandles).map(([key,handle])=>`${key}: page(handle: "${handle}") { body }`).join('\n  ')}
}`;

const slug = value => typeof value==='string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) && value.length<=90;
const string = (value,max=250) => typeof value==='string' && Boolean(value.trim()) && value.length<=max;
const list = (value,check,max=30) => Array.isArray(value) && value.length<=max && value.every(check);
const isoDate = value => typeof value==='string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0,10)===value;
const localPath = value => typeof value==='string' && /^\/[a-zA-Z0-9][a-zA-Z0-9_\-/%.]*(?:\?[a-zA-Z0-9_=&%+-]+)?$/.test(value);
function httpsUrl(value) {
  if (!string(value,1800)) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol==='https:' && !parsed.username && !parsed.password;
  } catch { return false; }
}
const source = value => value && string(value.title) && (httpsUrl(value.url)||localPath(value.url)) && (!value.type||string(value.type,100));
function photo(value) {
  if (!value) return true;
  if (!string(value.alt) || !string(value.credit) || !string(value.src,1000)) return false;
  const local = value.src.startsWith('/assets/') && localPath(value.src);
  const shopify = httpsUrl(value.src) && new URL(value.src).hostname==='cdn.shopify.com';
  return (local||shopify) && (!value.source||httpsUrl(value.source)) && (!value.license||string(value.license,100)) && (!value.licenseUrl||httpsUrl(value.licenseUrl));
}

const dimensions = ['sweetness','acidity','fruitiness','intensity','complexity','wood','maturation','mouthfeel','finish'];
function validItem(key,item) {
  if (!item || !slug(item.slug) || !isoDate(item.updated)) return false;
  if (key==='profiles') return string(item.name)&&string(item.kind,120)&&string(item.note,3000)&&source(item.source)&&
    item.dimensions&&typeof item.dimensions==='object'&&!Array.isArray(item.dimensions)&&
    Object.entries(item.dimensions).every(([name,value])=>dimensions.includes(name)&&string(value,400))&&(!item.handle||slug(item.handle));
  if (!string(item.intro,3000)||!list(item.sections,section=>section&&string(section.title)&&string(section.text,12000),30)||!item.sections.length||
      !list(item.sources,source,30)||!item.sources.length||!photo(item.image)) return false;
  if (key==='regions') return string(item.name)&&/^[A-Z]{2}$/.test(item.iso)&&
    Number.isFinite(item.lat)&&Math.abs(item.lat)<=85&&Number.isFinite(item.lon)&&Math.abs(item.lon)<=180&&
    list(item.types,type=>string(type,80)&&!type.includes('|'),20)&&item.types.length>0&&list(item.manufacturers,slug);
  if (key==='manufacturers') return string(item.name)&&slug(item.region)&&string(item.location)&&httpsUrl(item.website);
  return string(item.title)&&list(item.related,slug)&&list(item.products,slug);
}

export function academyOverrides(bodies) {
  const result = {};
  for (const key of Object.keys(academyContentHandles)) {
    const body = bodies?.[key]?.body;
    if (typeof body!=='string'||body.length>320000) continue;
    const token = /BIOTTOS-ACADEMY-V1:([A-Za-z0-9_-]{3,300000})(?![A-Za-z0-9_-])/.exec(body)?.[1];
    if (!token) continue;
    try {
      const entries = JSON.parse(Buffer.from(token,'base64url').toString('utf8'));
      if (list(entries,item=>validItem(key,item),100)&&new Set(entries.map(item=>item.slug)).size===entries.length) result[key]=entries;
    } catch { /* An invalid revision falls back to the bundled edition. */ }
  }
  return result;
}

export function mergeAcademyContent(seeds,overrides) {
  return Object.fromEntries(Object.entries(seeds).map(([key,entries])=>{
    const merged = new Map(entries.map(entry=>[entry.slug,entry]));
    for (const entry of overrides?.[key]||[]) merged.set(entry.slug,entry);
    return [key,[...merged.values()]];
  }));
}
