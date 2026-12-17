export const facts = () => `<dl class="bt-facts">${[['33','Apfelsorten'],['Rund 3 Jahre','Reife des Apfelessigs'],['Thurgau','Herkunft']].map(([n,label])=>`<div><dt>${label}</dt><dd>${n}</dd></div>`).join('')}</dl>`;
export function pairings(){
 return `<div class="bt-folds">${[
 ['Hartkäse','Gib einen Tropfen auf einen Splitter Sbrinz. Probiere zum Vergleich ein Stück pur.'],
 ['Nüsslisalat','Rühre einen Teelöffel Apfelbalsamico mit zwei Teelöffeln Baumnussöl und einer Prise Salz an.'],
 ['Ofengemüse','Träufle den Balsamico erst am Tisch über noch warme Rüebli.'],
 ['Vanilleglace','Beginne mit zwei Tropfen auf einem Löffel Glace. Wie verändert sich die Süsse?']
 ].map(([title,text])=>`<details name="pairing"><summary>${title}</summary><p>${text}</p></details>`).join('')}</div>`;
}
export function explore(path){
 const links=[['compass','Essig finden','/essigakademie/essigfinder'],['gift','Geschenk gestalten','/geschenk-konfigurator'],['press','Unsere Manufaktur','/essigakademie/manufaktur'],['place','Besuch planen','/kontakt'],['globe','Essigweltkarte','/essigakademie/weltkarte']];
 return `<nav class="bt-explore" aria-label="Biottos entdecken">${links.filter(([, ,url])=>url!==path).slice(0,4).map(([key,label,url])=>`<a href="${url}">${engraving(key)}${label}</a>`).join('')}</nav>`;
}
// Large navigation illustrations use a separate optical size from text labels.
const vignettes = {
 apple: `
  <path class="ground" d="M14 82h72m-55 4h35"/>
  <path class="paper" d="M49 33C24 18 9 43 23 69Q33 86 49 80Q66 87 77 67C90 38 72 20 49 33Z"/>
  <path class="ink" d="M50 28Q53 8 81 10Q74 31 50 28Z"/>
  <path class="light" d="M54 26l19-12m-10 7h7"/>
  <path d="M49 37q0-16-11-23m2 21q9 5 18 0M26 51q1-10 10-13"/>
  <path class="etch" d="m71 49 5-5m-7 12 8-8M65 65l11-11M61 74l14-14M60 78l11-11m-5 2 2 4"/>
  <path class="brass" d="M24 28Q11 27 9 14q16 1 15 14Z"/>
 `,
 leaf: `
  <path class="ground" d="M11 82h78m-61 4h36"/>
  <ellipse cx="50" cy="51" rx="39" ry="6" class="ink"/>
  <path class="paper" d="M64 21c-7-1-6 9-11 15-5 5-9 10-7 17 2 8 9 10 17 10 11 0 19-5 18-15-1-7-7-11-9-18-1-5-2-10-8-9Z"/>
  <path d="M64 23q-1-9 5-14"/>
  <path class="ink" d="M65 16Q75 5 88 14q-10 9-23 2Z"/>
  <path class="light" d="M69 15q7-2 13-1"/>
  <path class="etch" d="M68 27q1 7 5 12m0 4 2-2m-4 8 6-6m-4 8 5-5m-2 6 2-2m-19-15 2-5"/>
  <path class="paper" d="M34 34C14 24 9 46 22 60q5 5 13 2c14 6 26-21 13-29q-5-3-14 1Z"/>
  <path d="M34 36q0-8-7-14m-5 22q0-6 5-7"/>
  <path class="ink" d="M34 28Q37 14 54 15 48 29 34 28Z"/>
  <path class="light" d="M37 26l11-8"/>
  <path class="etch" d="m47 42 3-3m-6 10 7-7m-5 10 5-5"/>
  <path class="paper" d="M12 51q38 7 76 0L77 77q-27 7-54 0Z"/>
  <path class="ink" d="M10 48q40 8 80 0l-1 6q-39 8-78 0Z"/>
  <path d="M18 64q32 7 64 0M22 74q28 6 56 0"/>
  <path class="etch" d="m23 57 3 6m7-5 2 7m9-6 1 7m11-7-1 7m12-8-2 7m12-8-3 6M30 68l2 7m9-6 1 7m9-6v7m11-8-1 7m12-8-2 6"/>
  <path class="brass" d="M45 53h10v5H45Z"/>
 `,
 bottle: `
  <path class="ground" d="M14 82h72m-46 4h26"/>
  <path class="paper" d="M56 34h11v13c0 7 8 6 8 15v18H48V62c0-9 8-8 8-15Z"/>
  <path class="brass" d="M55 30h13v6H55zM52 62h19v12H52Z"/>
  <path class="ink" d="M32 14h12v23c0 9 10 6 10 18v26H22V55c0-12 10-9 10-18Z"/>
  <path class="brass" d="M31 10h14v8H31ZM32 21h12v2H32Z"/>
  <path class="paper" d="M25 53h26v20H25Z"/>
  <path class="ink" d="M38 57q-9 12 0 12t0-12Z"/>
  <path class="light" d="M35 27v10q0 6-6 10m-3 30h15"/>
 `,
 book: `
  <path class="ground" d="M9 81h82m-57 4h30"/>
  <path class="ink" d="M9 27h82v49H57l-7 4-7-4H9Z"/>
  <path class="paper" d="M50 25Q32 14 13 20v50q18-5 37 5 19-10 37-5V20q-19-6-37 5v50"/>
  <path class="brass" d="M67 17h10v26l-5-6-5 6Z"/>
  <path class="ink" d="M31 40c-11-8-12 14 0 11 11 3 11-18 0-11Zm0-3q0-8 10-7-2 7-10 7Z"/>
  <path class="etch" d="m21 57 19 2m-19 2 13 1m24-12 21-3m-21 8 21-3m-21 8 13-2"/>
 `,
 jar: `
  <path class="ground" d="M17 83h66m-49 4h31"/>
  <path class="paper" d="M41 29h18v10c0 6 14 5 14 21v15q0 7-23 7t-23-7V60c0-16 14-15 14-21Z"/>
  <path class="brass" d="M38 25h24v7H38z"/>
  <path d="M50 25V11a4 4 0 0 1 8 0v6a4 4 0 0 0 8 0V8"/>
  <path class="ink" d="M30 58q9-4 20 0t20 0v16q0 5-20 5t-20-5Z"/>
  <path class="light" d="M35 61v12m8-7h1m13-2h1m-8 8h1"/>
  <circle cx="45" cy="49" r="2"/><circle cx="53" cy="41" r="1.5"/>
 `,
 drop: `
  <path class="ground" d="M19 76c-9 12 71 12 62 0M30 74q20 7 40 0"/>
  <path class="ink" d="M50 10C46 29 28 39 28 53a22 22 0 0 0 44 0C72 39 54 29 50 10Z"/>
  <path class="light" d="M45 34Q27 55 42 65M60 62l7-7m-11 13 9-9"/>
  <path class="brass" d="M65 31q0-15 20-16-4 16-20 16Z"/>
 `,
 time: `
  <path class="ground" d="M14 83h72m-52 4h32"/>
  <path class="ink" d="M23 12h54v6H23zM23 76h54v6H23zM28 18h4v58h-4zm40 0h4v58h-4z"/>
  <path d="M36 19c0 20 11 20 11 28S36 56 36 75m28-56c0 20-11 20-11 28s11 9 11 28"/>
  <path class="brass" d="M40 29h20q-2 7-10 13-8-6-10-13Zm0 43 10-10 10 10Z"/>
  <path class="etch" d="M50 45v4m0 4v1m0 4v1"/>
 `,

 globe: `
  <path class="ground" d="M15 84h70m-55 4h20"/>
  <g transform="rotate(23 49 40)">
   <circle class="paper" cx="49" cy="40" r="27"/>
   <ellipse cx="49" cy="40" rx="13" ry="27"/>
   <path class="etch" d="M49 13v54M22 40h54M26 26q23 8 46 0M26 54q23-8 46 0"/>
   <path class="ink" d="M52 19l6-3 8 5 5 8-7 1-2 6-4-6-8-3-2-4ZM44 31l11 4 4 11-6 4-2 10-4-1-5-12-7-4 1-8Zm-17-3 8-6 4 5-5 4-3 9-6-3Z"/>
   <path d="M49 7v6m0 54v5"/>
   <path class="brass" d="M49 6a34 34 0 0 1 0 68v-3a31 31 0 0 0 0-62Z"/>
  </g>
  <path class="ink" d="M46 72h7v5l11 4v3H35v-3l11-4Z"/>
 `,
 compass: `
  <path d="M15 82h68M22 86h13m21 0h14" class="ground"/>
  <path class="ink" d="M30 17h12v21c0 5 10 6 10 15v25q0 4-4 4H24q-4 0-4-4V53c0-9 10-10 10-15Z"/>
  <path class="brass" d="M29 10h14v9H29zM30 22h12v3H30z"/>
  <path class="light" d="M33 27v11c0 8-9 7-9 17v18m3 5h9"/>
  <path class="paper" d="M22 53q14 2 28 0v18q-14 2-28 0Z"/>
  <path class="ink" d="M36 57c-1 3-4 5-4 8a4 4 0 0 0 8 0c0-3-3-5-4-8Z"/>
  <path class="paper" d="M65 51c-17-9-24 9-16 23q5 11 15 7c12 6 22-9 21-21-1-9-10-14-20-9Z"/>
  <path d="M58 53q6 3 12 0M64 54q0-11-6-16M51 64q0-7 5-8"/>
  <path class="ink" d="M65 46q2-16 22-15-4 15-22 15Z"/>
  <path class="light" d="m67 44 13-9"/>
  <path class="etch" d="m80 61 3-3m-5 10 5-6m-8 12 7-8m-12 13 9-8m-12 8 5-5"/>
 `,
 gift: `
  <path class="ground" d="M9 83h70m-57 4h19m27-8h20"/>
  <path class="paper" d="m16 42 47 5 20-10v34L63 82l-47-6Z"/>
  <path class="ink" d="m63 47 20-10v34L63 82Z"/>
  <path class="light" d="M68 51v26m4-28v26m4-28v25m4-27v25"/>
  <path class="paper" d="m12 35 21-9 54 5-23 11Z"/>
  <path class="paper" d="m12 35 52 7 23-11v9L64 51l-52-7Z"/>
  <path d="M64 42v9M16 48l47 6"/>
  <path class="brass" d="m34 38 21-10 9 1-21 10v40l-9-1ZM22 31l8-3 47 8-7 3Z"/>
  <path class="paper" d="M50 32C28 35 18 19 30 15c8-3 17 9 20 17ZM51 32C58 8 72 6 74 16c2 8-13 15-23 16Z"/>
  <path d="M30 25c-2-9 9-6 18 6m6-2c7-11 15-16 17-9"/>
  <path class="brass" d="M46 29q4-4 8-1l1 6-9 1Z"/>
  <path d="M47 33q-15-3-25 5m31-5q10 0 15 7"/>
  <path class="etch" d="m19 67 5 6m-5-11 10 12m-7-14 9 10m-4-11 4 5"/>
 `,
 press: `
  <path class="ground" d="M7 84h85m-59 4h24"/>
  <path class="ink" d="M15 25h7v54h-7zm54 0h7v54h-7zM10 20h71v8H10zM10 79h71v5H10z"/>
  <path class="paper" d="M42 10h7v36h-7Z"/>
  <path d="M22 12h47m-28 7 9-4m-9 10 9-4m-9 10 9-4m-9 10 9-4m-9 10 9-4"/>
  <path class="ink" d="M37 41h17v5H37zM29 46h33v4H29z"/>
  <path class="paper" d="M26 50q20 3 39 0l-2 21q-17 3-35 0Z"/>
  <path class="etch" d="m31 51 1 20m4-20 1 21m4-20v20m5-20v20m5-20v20m5-21-1 21m6-21-1 20"/>
  <path class="brass" d="M26 54q19 3 39 0v3q-20 3-39 0Zm1 11q18 3 37 0v3q-19 3-37 0Z"/>
  <path class="paper" d="M12 71q36 4 76-1l-5 5q-38 4-71 1Z"/>
  <path class="light" d="M18 30v36m54-36v36"/>
  <path class="ink" d="M20 10h5v4h-5zm46 0h5v4h-5z"/>
 `,
 place: `
  <path class="ground" d="M7 82h86M20 86h18m28 0h13"/>
  <path class="paper" d="M16 36h68v45H16zM19 18h62v16H19z"/>
  <path class="ink" d="M13 33h74v4H13zM12 15h76v4H12z"/>
  <path class="brass" d="M27 26h11m24 0h11"/>
  <path class="ink" d="M50 24c-7-5-8 7 0 6 7 1 8-11 0-6Zm0-1q1-4 5-3-1 3-5 3Z"/>
  <path d="M22 49v24h30V49m-15 0v24M20 76h34m3 5V49h21v32"/>
  <path class="ink" d="M60 51h15v29H60z"/>
  <path class="light" d="M63 54h9v11h-9zM63 70h1"/>
  <path class="brass" d="M28 70v-7l2-2v-4h2v4l2 2v7Zm13 0v-5l2-2v-4h2v4l2 2v5Z"/>
  <path class="paper" d="M16 36h68l6 10q-4 8-10 0-5 8-10 0-5 8-10 0-5 8-10 0-5 8-10 0-5 8-10 0-5 8-10 0-6 8-10 0Z"/>
  <path class="ink" d="M16 36h8l-4 10q-6 8-10 0Zm17 0h8l-1 10q-5 8-10 0Zm17 0h9l1 10q-5 8-10 0Zm17 0h9l4 10q-5 8-10 0Z"/>
 `,
};
export function engraving(key){
 if(!Object.hasOwn(vignettes,key))return '';
 return `<svg class="bt-print" aria-hidden="true" focusable="false" viewBox="0 0 100 96" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${vignettes[key]}</svg>`;
}
