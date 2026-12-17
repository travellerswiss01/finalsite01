import {escape, icon} from '../render.js';
import {findVinegar, finderFields, finderSelection} from './finder.js';

const dimensions = [
  ['sweetness','Süsse'], ['acidity','Säure'], ['fruitiness','Fruchtigkeit'], ['intensity','Intensität'],
  ['complexity','Komplexität'], ['wood','Holzaromen'], ['maturation','Reifearomen'],
  ['mouthfeel','Mundgefühl'], ['finish','Nachhall'],
];
const button = label => `<button type="submit" class="ac-button">${label} ${icon('arrow')}</button>`;

export function finder(params, products, links, offers) {
  const selection = finderSelection(params);
  const submitted = params.has('gericht-finden');
  const results = submitted && Object.keys(selection).length ? findVinegar(selection) : [];
  const mainFields = ['dish','preference','occasion'];
  const more = Object.keys(finderFields).filter(key=>!mainFields.includes(key));
  const controls = names => names.map(name=>[name,finderFields[name]]).map(([name,{label,options}]) => `
    <label>${label}<select name="${name}"><option value="">${name==='dish'?'Bitte wählen':'Offen'}</option>
    ${Object.entries(options).map(([value,text])=>`<option value="${value}"${selection[name]===value?' selected':''}>${text}</option>`).join('')}</select></label>`).join('');
  const [best,...alternatives] = results;
  const recommendations = best ? `<section class="ac-result" id="empfehlung" aria-labelledby="ac-finder-result">
    <p class="ac-kicker">Empfehlung</p><h2 id="ac-finder-result">${best.title}</h2><p class="ac-lead">${best.reason}</p>
    <dl class="ac-definitions"><div><dt>So verwenden</dt><dd>${best.use}</dd></div>
    ${best.dose?`<div><dt>Als Startmenge</dt><dd>${best.dose}</dd></div>`:''}</dl>
    ${best.link&&links.has(best.link)?`<p><a class="ac-textlink" href="${links.get(best.link)}">${best.title} im Lexikon</a></p>`:''}
    ${offers(['appleBalsamic','pearBalsamic'].includes(best.key)&&(selection.dish==='gift'||selection.occasion==='present')?[...best.products,'balsamico-duo']:best.products,products)}
    ${alternatives.length?`<h3>Alternativen</h3><ul class="ac-alternatives">${alternatives.map(item=>`<li><strong>${item.title}</strong><p>${item.reason}</p>${item.link&&links.has(item.link)?`<a class="ac-textlink" href="${links.get(item.link)}">Lexikoneintrag</a>`:''}</li>`).join('')}</ul>`:''}
  </section>` : submitted?'<p class="ac-muted" role="status">Wähle mindestens ein Kriterium, um eine Empfehlung zu erhalten.</p>':'';
  return `<form class="ac-form ac-finder" action="#empfehlung" method="get">${controls(mainFields)}<details class="bt-more"${more.some(key=>selection[key])?' open':''}><summary>Genauer auswählen</summary><div class="ac-form-grid">${controls(more)}</div></details><div class="ac-actions"><input type="hidden" name="gericht-finden" value="1">${button('Essig finden')}<a href="/essigakademie/essigfinder">Zurücksetzen</a></div></form>${recommendations}<details class="ac-method"><summary>Wie entstehen die Empfehlungen?</summary><p>Regeln gewichten Verwendung, Hauptzutat und Gericht stärker als persönliche Vorlieben. Beim Würzen von Sushi-Reis bleibt Reisessig die Empfehlung. Die Anwendungshinweise sind kulinarische Richtwerte. Bezugsquellen erscheinen nur für geeignete Essige aus dem veröffentlichten Shop-Sortiment.</p><p><a href="/essigakademie/lexikon">Essigsorten und ihre Quellen nachlesen</a></p></details>`;
}

export function tasteAtlas(params, profiles, products, offers) {
  const selected = [...new Set(params.getAll('profil'))].filter(slug=>profiles.some(profile=>profile.slug===slug)).slice(0,3);
  const defaultProfiles = profiles.slice(0,2).map(profile=>profile.slug);
  const hasSelection = params.has('vergleichen');
  const compared = (hasSelection?selected:defaultProfiles).map(slug=>profiles.find(profile=>profile.slug===slug));
  const families = [
    ['Frucht und Balance',['fruitiness','sweetness','acidity']],
    ['Holz und Reifung',['wood','maturation','complexity']],
    ['Textur und Ausklang',['mouthfeel','intensity','finish']],
  ];
  const familyPanel = compared.length ? `<div class="ac-aroma-families" aria-label="Merkmalsgruppen">${families.map(([name,keys],index)=>`<details${index===0?' open':''}><summary>${name}</summary><dl>${compared.map(p=>{
    const descriptions=keys.map(key=>p.dimensions[key]).filter(Boolean);
    return `<div><dt>${escape(p.name)}</dt><dd>${descriptions.length?descriptions.map(v=>`<span>${escape(v)}</span>`).join(''):'Keine Angabe in dieser Gruppe'}</dd></div>`;
  }).join('')}</dl></details>`).join('')}</div>` : '';
  return `<section aria-labelledby="ac-taste-select"><h2 id="ac-taste-select">Bis zu drei Profile vergleichen</h2>
    <form class="ac-form" action="#vergleich" method="get"><fieldset class="ac-profile-options"><legend>Essige auswählen</legend>
    ${profiles.map(profile=>`<label><input type="checkbox" name="profil" value="${escape(profile.slug)}" ${(hasSelection?selected:defaultProfiles).includes(profile.slug)?'checked':''}> <span>${escape(profile.name)}<small>${escape(profile.kind)}</small></span></label>`).join('')}
    </fieldset><div class="ac-actions"><input type="hidden" name="vergleichen" value="1">${button('Vergleichen')}</div></form>
    <div id="vergleich" class="ac-compare">${params.getAll('profil').length>3?'<p role="status">Die ersten drei ausgewählten Profile werden angezeigt.</p>':''}
    ${compared.length?`${familyPanel}<div class="ac-table-scroll" tabindex="0" role="region" aria-label="Sensorischer Vergleich, horizontal scrollbar"><table><caption>Sensorischer Vergleich</caption><thead><tr><th scope="col">Merkmal</th>${compared.map(p=>`<th scope="col">${escape(p.name)}<small>${escape(p.kind)}</small></th>`).join('')}</tr></thead>
    <tbody>${dimensions.map(([key,label])=>`<tr><th scope="row">${label}</th>${compared.map(p=>`<td>${p.dimensions[key]?escape(p.dimensions[key]):'<span class="ac-muted">Keine Angabe</span>'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
    <ul class="ac-profile-sources">${compared.map(p=>`<li><strong>${escape(p.name)}</strong><p>${escape(p.note)}${p.updated?` · ${escape(p.updated)}`:''}</p><a href="${escape(p.source.url)}">${escape(p.source.title)}</a></li>`).join('')}</ul>
    ${offers(compared.map(p=>p.handle).filter(Boolean),products)}`:'<p role="status">Wähle mindestens ein Profil aus.</p>'}</div></section>
    <details class="ac-method"><summary>Herkunft der Angaben</summary><p>Herstellerangaben beschreiben Rezeptur oder den vom Betrieb berichteten Geschmack. Typische Kategorieprofile beschreiben eine Essigart oder eine geschützte Herkunft. Wissenschaftliche Messwerte benötigen eine dokumentierte Methode. Sensorische Erhebungen benötigen ein Prüfprotokoll. Persönliche Bewertungen legst du im <a href="/essigakademie/degustationsbuch">Degustationsbuch</a> an.</p><p><a href="https://www.iso.org/standard/58042.html">ISO 13299 zur Erstellung sensorischer Profile</a></p></details>`;
}

export function diary() {
  const small = (name,label,required=false)=>`<label>${label}<input name="${name}" maxlength="160" ${required?'required':''}></label>`;
  const score = (name,label)=>`<label>${label}<select name="${name}"><option value="">Offen</option>${[1,2,3,4,5].map(v=>`<option value="${v}">${v}</option>`).join('')}</select></label>`;
  return `<div data-academy-diary class="ac-diary"><p class="ac-local-note">Deine Einträge und Fotos bleiben in diesem Browser auf diesem Gerät. Exportiere regelmässig eine Sicherung. Private Browserfenster und das Löschen von Websitedaten können gespeicherte Einträge entfernen. <a class="ac-textlink" href="/rechtliches/datenschutz">Datenschutz bei Biottos Lädeli</a></p>
    <p data-diary-status role="status"></p><noscript><p>Aktiviere JavaScript, um deine Einträge in diesem Browser zu verwalten.</p></noscript>
    <div data-diary-ui hidden><form class="ac-form" data-diary-form><h2 data-diary-edit-title>Neue Degustation</h2>
    <div class="ac-form-grid">${small('title','Produktname',true)}${small('producer','Hersteller')}${small('origin','Herkunft')}${small('type','Essigart')}
    <label>Degustationsdatum<input type="date" name="date" required></label>${score('rating','Persönliche Bewertung (1–5)')}</div>
    <details class="ac-method"><summary>Sensorische Bewertung ergänzen</summary><p>1 steht für schwach ausgeprägt, 5 für stark ausgeprägt.</p><div class="ac-form-grid">${dimensions.map(([name,label])=>score(name,label)).join('')}</div></details>
    <div class="ac-form-grid"><label>Geschmacksnotizen<textarea name="notes" maxlength="4000" rows="4"></textarea></label><label>Verwendungsideen<textarea name="ideas" maxlength="4000" rows="4"></textarea></label></div>
    <div class="ac-form-grid"><label>Foto hinzufügen<input name="photo" type="file" accept="image/jpeg,image/png,image/webp"></label><label class="ac-checkbox"><input type="checkbox" name="favorite"> Als Favorit merken</label><label class="ac-checkbox" hidden><input type="checkbox" data-diary-photo-remove> Gespeichertes Foto entfernen</label></div>
    <div class="ac-actions">${button('Eintrag speichern')}<button type="button" class="ac-secondary" data-diary-cancel hidden>Bearbeitung abbrechen</button></div></form>
    <section aria-labelledby="ac-history" class="ac-diary-history"><h2 id="ac-history">Degustationshistorie</h2><div class="ac-form-grid ac-history-controls">
    <label>Einträge suchen<input type="search" data-diary-search placeholder="Produkt, Herkunft, Notizen …"></label><label>Einträge filtern<select data-diary-filter><option value="all">Alle Einträge</option><option value="favorites">Favoriten</option></select></label><label>Essigart<select data-diary-type-filter><option value="all">Alle Essigarten</option></select></label></div><div data-diary-list></div></section>
    <section class="ac-method" aria-labelledby="ac-backup"><h2 id="ac-backup">Datensicherung</h2><p>Die JSON-Datei enthält deine privaten Notizen und Fotos. Bewahre sie an einem Ort auf, dem du vertraust.</p><div class="ac-actions"><button class="ac-secondary" type="button" data-diary-export>Sicherung exportieren</button><label>Sicherung importieren<input type="file" data-diary-import accept=".json,application/json"></label></div></section></div></div>`;
}
