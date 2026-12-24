import content from './blog-content.json' with {type:'json'};

export const BLOG_PATH='/blogs/aus-dem-laedeli';
export const articles=content.filter(article=>article.isPublished);
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const articleUrl=article=>`${BLOG_PATH}/${encodeURIComponent(article.handle)}`;
export const plainText=value=>String(value||'').replace(/<[^>]*>/g,'').trim();
// The checked-in editorial snapshot comes from the merchant's published Shopify articles.
// Map Shopify links to this storefront's actual routes, without changing external links.
export function localArticleBody(body,products=[]){
 const handles=new Set(products.map(p=>p.handle));
 // Preserve historical product names without sending visitors to a deleted SKU.
 return body.replace(/href="(?:https:\/\/biottoslaedeli\.myshopify\.com)?\/products\//g,'href="/produkte/')
  .replace(/<a href="\/produkte\/([\w-]+)">([^<]*)<\/a>/g,(link,handle,name)=>handles.size&&!handles.has(handle)?name:link)
  .replace(/href="\/collections\/all"/g,'href="/sortiment"')
  .replace(/href="\/pages\/contact"/g,'href="/kontakt"');
}
function articleImage(image,title,eager){
 if(!image?.url)return '';
 const url=new URL(image.url);url.searchParams.set('width','800');
 return `<img src="${esc(url.href)}" alt="${esc(image.altText||title)}" width="800" height="650" loading="${eager?'eager':'lazy'}" decoding="async">`;
}
function photo(article,eager=false,shopLinks=false){
 const image=articleImage(article.image,article.title,eager);
 const primary=article.image?.detail?`<span class="journal-photo-detail">${image}</span>`:image;
 const comparison=articleImage(article.comparisonImage,article.title,eager);
 if(!comparison)return primary;
 const photoCell=(img,product,title)=>shopLinks
  ?`<a class="journal-pair-bottle journal-pair-bottle--${product}" href="#journal-buy-${product}" aria-label="${title} · 100 ml kaufen">${img}</a>`
  :`<span class="journal-pair-bottle journal-pair-bottle--${product}">${img}</span>`;
 return `<div class="journal-photo-pair${shopLinks?' journal-photo-pair--buy':''}">${photoCell(primary,'apfelessig','Apfelessig')}${photoCell(comparison,'apfelbalsamico','Apfelbalsamico')}</div>`;
}
function cards(items){return items.map(article=>`<article class="journal-card"><a class="journal-photo" href="${articleUrl(article)}" aria-label="${esc(article.title)}">${photo(article)}</a><div class="journal-card-copy"><p class="journal-kicker">${esc(article.tags[0]||'Aus dem Lädeli')}</p><h2><a href="${articleUrl(article)}">${esc(article.title)}</a></h2><p>${esc(plainText(article.summary))}</p><a class="journal-read" href="${articleUrl(article)}">Artikel lesen <span aria-hidden="true">↗</span></a></div></article>`).join('');}
export function blogTeaser(){return `<section class="container journal-teaser" aria-labelledby="JournalTeaser"><div class="journal-heading"><div><p class="journal-kicker">AUS UNSERER FAMILIENKÜCHE</p><h2 id="JournalTeaser">Aus dem Lädeli</h2><p>Was wir zum Käse servieren, wie wir mit Most kochen und was wir gerne verschenken.</p></div><a class="journal-read" href="${BLOG_PATH}">Alle Artikel ansehen →</a></div><div class="journal-grid">${cards(articles.slice(0,3))}</div></section>`;}
export function blogIndex(){return `<section class="container journal-index"><header class="journal-intro"><p class="journal-kicker">BIOTTOS LÄDELI · DAS JOURNAL</p><h1>Aus dem Lädeli</h1><p>Hier teilen wir Rezepte aus unserer Küche und erzählen, wie wir in Maischhausen aus Äpfeln Most, Essig und Balsamico machen.</p></header><div class="journal-grid">${cards(articles)}</div></section>`;}
function readingTime(body){
 const words=plainText(body).trim().split(/\s+/).filter(Boolean).length;
 const minutes=Math.max(1,Math.ceil(words/180));
 return minutes===1?'1 Minute Lesezeit':minutes+' Minuten Lesezeit';
}
function articleContent(article,products){
 const body=localArticleBody(article.body,products);
 if(article.handle!=='ottos-tomatensorten')return body;
 const filter='<form hidden><input type="search" aria-label="Tomate suchen" placeholder="Name oder Küchentipp"><select aria-label="Farbe"><option value="">Alle Farben</option><option>Rot</option><option>Rosa</option><option>Gelb</option><option>Orange</option><option>Grün</option><option>Dunkel</option><option>Offen</option></select><button type="reset">Alle anzeigen</button></form>';
 return '<link rel="stylesheet" href="/assets/ottos-archiv-20.css">'+body.replace('<!--tomato-filter-->',filter)+'<script defer src="/assets/ottos-archiv-20.js"></script>';
}
export function articlePage(article,purchase='',products=[]){return `<article class="container journal-article"><nav class="breadcrumbs" aria-label="Brotkrumennavigation"><a href="/">Startseite</a> / <a href="${BLOG_PATH}">Aus dem Lädeli</a></nav><header class="journal-article-header"><div><p class="journal-kicker">${esc(article.tags.join(' · '))}</p><h1>${esc(article.title)}</h1><p class="journal-deck">${esc(plainText(article.summary))}</p><p class="journal-byline">Von ${esc(article.authorName || "Biottos Lädeli")} · ${readingTime(article.body)}</p></div><div class="journal-article-photo">${photo(article,true,true)}</div></header><div class="journal-body">${articleContent(article,products)}${purchase}<p class="journal-back"><a href="${BLOG_PATH}">← Alle Artikel aus dem Lädeli</a></p></div></article>`;}
