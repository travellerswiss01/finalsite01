// Small pen illustrations. All coordinates belong to a 48 × 48 viewBox.
const drawings = {
 apple:'M24 16C6 5 3 26 12 38Q17 45 24 41Q32 45 37 36C45 20 37 9 24 16ZM24 17Q24 9 19 6M24 12Q26 3 38 4Q34 13 24 12M15 20Q11 24 15 31M28 38l5-5M31 39l4-4',
 press:'M5 42h38M9 41V10h30v31M6 10h36M15 5h18M24 5v16M20 13l8-3M20 17l8-3M13 21h22v15H13zM13 25h22M13 32h22M18 21v15M24 21v15M30 21v15M22 36v4h4v-4',
 globe:'M39 21a15 15 0 1 1-30 0a15 15 0 1 1 30 0M30 7Q10 14 18 35M30 7Q37 25 18 35M11 15l26 12M17 8q6 8 22 11M9 23q15 2 22 11M33 2A21 21 0 0 1 15 40M24 42v3M15 45h18',
 compass:'M24 5a19 19 0 1 1 0 38a19 19 0 1 1 0-38M24 2v8M24 38v8M2 24h8M38 24h8M35 12l-7 16-16 8 8-17zM20 19l8 9M14 14l-2-2M34 34l2 2',
 book:'M24 13Q14 7 4 10v28q10-3 20 3 10-6 20-3V10q-10-3-20 3v28M9 16l10 2M9 21l10 2M9 26l7 1M29 18l10-2M29 23l10-2M29 28l6-1M34 10V5h5v4',
 spoon:'M18 27C-2 20 15 1 24 11q6 7 1 14L43 39q2 5-4 4L22 28zM12 17q0 5 6 6M35 3q-9 12 0 12t0-12z',
 drop:'M24 3C21 14 9 22 10 30a14 14 0 0 0 28 0C39 22 27 14 24 3ZM16 28q-2 8 6 10M30 36l3-4',
 time:'M11 5h26M11 43h26M15 6c0 14 7 13 7 18s-7 4-7 18M33 6c0 14-7 13-7 18s7 4 7 18M17 14h14M18 39l6-6 6 6M24 26v2',
 bottle:'M19 4h10v5H19zM20 9v7c0 5-7 4-7 11v15q11 3 22 0V27c0-7-7-6-7-11V9M13 26h22M13 38h22M24 28q-7 8 0 8t0-8zM20 13h8',
 jar:'M16 12h16v6q7 3 7 10v13q-15 4-30 0V28q0-7 7-10zM10 29q7-4 14 0t14 0M22 12V6h7V3M17 35h.6M25 38h.6M30 24h.6M26 19h.6M18 24h.6',
 cheese:'M5 26L32 9q9 4 11 15L5 26v14l38-2V24M18 21l4-2M31 17l3 1M15 32a2 2 0 1 0 .1 0M32 30a2 2 0 1 0 .1 0',
 leaf:'M8 38Q0 14 42 6Q42 47 8 38ZM4 44l31-31M15 33l1-11M15 33l12-1M23 25l1-9M23 25l10-2',
 carrot:'M5 43Q9 26 20 15Q34 12 34 28Q23 39 5 43ZM24 15Q17-1 27 6l3 9Q37-1 40 7l-6 10Q49 12 43 21l-10 2M16 21l5 5M11 30l4 4M26 34l-3-3',
 ice:'M5 23h38Q38 36 24 36T5 23ZM24 36v6M15 43h18M10 23a9 9 0 0 1 18 0M27 19q6-11 12 4M18 14a8 8 0 0 1 16 1M32 10l7-7',
 gift:'M5 17h38v7H5zM8 24v18h32V24M21 17v25M27 17v25M24 17C-2 16 16-6 24 17C50 16 32-6 24 17Z',
 wheel:'M24 4a20 20 0 1 1 0 40a20 20 0 1 1 0-40M24 12a12 12 0 1 1 0 24a12 12 0 1 1 0-24M24 4v8M24 36v8M4 24h8M36 24h8M10 10l6 6M32 32l6 6M10 38l6-6M32 16l6-6M24 16q-10 13 0 13t0-13z',
 place:'M24 42Q9 26 9 18a15 15 0 1 1 30 0Q39 26 24 42ZM24 11a7 7 0 1 1 0 14a7 7 0 1 1 0-14M12 37Q-6 44 24 45Q54 44 36 37',
};
export const pen = key => `<svg aria-hidden="true" focusable="false" class="bt-pen" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="${drawings[key]}"/></svg>`;
export const facts = () => `<dl class="bt-facts">${[['apple','33','Apfelsorten'],['time','Rund 3 Jahre','Reife des Apfelessigs'],['place','Thurgau','Herkunft']].map(([key,n,label])=>`<div><dt>${pen(key)}${label}</dt><dd>${n}</dd></div>`).join('')}</dl>`;
export function pairings(){
 return `<div class="bt-folds">${[
 ['cheese','Hartkäse','Gib einen Tropfen auf einen Splitter Sbrinz. Probiere zum Vergleich ein Stück pur.'],
 ['leaf','Nüsslisalat','Rühre einen Teelöffel Apfelbalsamico mit zwei Teelöffeln Baumnussöl und einer Prise Salz an.'],
 ['carrot','Ofengemüse','Träufle den Balsamico erst am Tisch über noch warme Rüebli.'],
 ['ice','Vanilleglace','Beginne mit zwei Tropfen auf einem Löffel Glace. Wie verändert sich die Süsse?']
 ].map(([key,title,text])=>`<details name="pairing"><summary>${pen(key)}${title}</summary><p>${text}</p></details>`).join('')}</div>`;
}
export function explore(path){
 const links=[['compass','Essig finden','/essigakademie/essigfinder'],['gift','Geschenk gestalten','/geschenk-konfigurator'],['press','Unsere Manufaktur','/essigakademie/manufaktur'],['place','Besuch planen','/kontakt'],['globe','Essigweltkarte','/essigakademie/weltkarte']];
 return `<nav class="bt-explore" aria-label="Biottos entdecken">${links.filter(([, ,url])=>url!==path).slice(0,4).map(([key,label,url])=>`<a href="${url}">${pen(key)}${label}</a>`).join('')}</nav>`;
}
