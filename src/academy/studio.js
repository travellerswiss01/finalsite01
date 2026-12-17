import {pen, facts, pairings} from '../engravings.js';

export const symbols = {'':'apple',manufaktur:'press',magazin:'book',weltkarte:'globe',essigfinder:'compass',geschmacksatlas:'wheel',degustationsbuch:'spoon',lexikon:'book',manufakturen:'place'};
export function entries(){
 const links=[['essigfinder','Essig finden'],['weltkarte','Weltreise'],['manufaktur','Herstellung'],['lexikon','Küchenfragen']];
 return `<nav class="bt-paths" aria-label="Direkt entdecken">${links.map(([slug,label])=>`<a href="/essigakademie/${slug}">${pen(symbols[slug])}${label}</a>`).join('')}</nav>`;
}
export function journey(){
 const stages=[
 ['apple','Ernten','33 Apfelsorten aus dem Thurgau bilden die Grundlage.'],
 ['press','Pressen','Aus den Äpfeln pressen wir Süssmost.'],
 ['jar','Vergären','Hefen verwandeln den Fruchtzucker in Alkohol.'],
 ['drop','Essig gewinnen','Mit Sauerstoff wandeln Essigsäurebakterien Alkohol in Essigsäure um.'],
 ['time','Reifen lassen','Unser Apfelessig reift rund drei Jahre.'],
 ['bottle','Vollenden','Wir mischen den Apfelessig mit Apfeldicksaft und füllen den Balsamico ab.']];
 return `<section class="ac-section"><p class="ac-kicker">Aus der Mosterei</p><h2>Vom Baum in die Flasche</h2><ol class="bt-journey">${stages.map(([key,title,text],i)=>`<li>${pen(key)}<div><h3><small>0${i+1}</small> ${title}</h3><p>${text}</p></div></li>`).join('')}</ol></section>`;
}
export function tasting(){
 return `<section class="bt-studio ac-section" id="probieren">
 <div><p class="ac-kicker">Balsamico-Sepps Tipp</p><h2>Ein Apfel, zwei Schnitze</h2>
 <img src="/assets/biottos-josef-apfel-720.webp" width="720" height="464" alt="Josef Zehnder mit einem Apfel" loading="lazy">
 <p>Gib auf den ersten Schnitz einen Tropfen Apfelessig, auf den zweiten einen Tropfen Apfelbalsamico.</p>
 <div class="bt-folds">${[['apple','Riechen','Rieche an beiden Schnitzen. Wo erkennst du den frischen Apfel deutlicher?'],['spoon','Probieren','Probiere zuerst den Schnitz mit Apfelessig. Nimm einen Schluck Wasser und vergleiche dann die Süsse und Säure des zweiten.'],['time','Nachschmecken','Warte einen Moment. Welche Note bleibt länger? Wie intensiv ist sie noch?']].map(([key,title,copy],i)=>`<details name="taste"><summary>${pen(key)}0${i+1} · ${title}</summary><p>${copy}</p></details>`).join('')}</div>
 <a class="ac-textlink" href="/essigakademie/degustationsbuch">Eindruck festhalten</a></div>
 <div><p class="ac-kicker">Apfelbalsamico</p><h2>Was passt dazu?</h2>${pairings()}
 <a class="ac-textlink" href="/essigakademie/geschmacksatlas">Geschmacksprofile vergleichen</a>
 <div class="bt-quiz"><p class="ac-kicker">Essigquiz</p><details><summary>Was reift bei uns rund drei Jahre?</summary><p>Der Apfelessig. Erst danach kommt der Apfeldicksaft dazu.</p></details></div>
 </div></section>`;
}
export function profile(){
 return `<section class="bt-profile"><h2>33 Apfelsorten. Ein Balsamico.</h2>${facts()}
 <div class="bt-folds"><details><summary>${pen('wheel')}Geschmacksprofil</summary>
 <p><strong>Frucht</strong> · Thurgauer Äpfel<br><strong>Süsse</strong> · Apfeldicksaft<br><strong>Säure</strong> · gereifter Apfelessig</p>
 <p><strong>Intensität</strong> · Vergleiche einen Tropfen auf Brot mit einem zweiten auf Brot und Öl. Wo schmeckst du den Apfel deutlicher?</p>
 <a href="/essigakademie/geschmacksatlas">Im Geschmacksatlas vergleichen</a></details></div>
 <h3>Ein paar Tropfen zum Schluss.</h3>${pairings()}</section>`;
}
