import tomatoes from './tomaten.json' with {type:'json'};
import baseFruit from './sortenbuch.json' with {type:'json'};
const e=s=>String(s||'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');

const notes={
  "Berner Rosen": {
    "press": [
      "In einer milden Mischung lohnt es sich, den frisch gepressten Saft zuerst allein zu riechen. Bleibt die Himbeernote erkennbar?",
      "Für einen feinen Fruchtessig interessant. Nach der Reifung prüfen, wie viel vom Duft geblieben ist.",
      "Mit wenig Dicksaft beginnen, damit die zarte Frucht im Vordergrund bleibt."
    ]
  },
  "Boskoop": {
    "press": [
      "Ein guter Partner für den säurearmen Usterapfel. Schon ein kleiner Anteil kann einen süssen Most lebendiger machen.",
      "Für einen kräftigen Grundmost geeignet. Die Säure der Frucht allein sagt noch nichts über die spätere Essigsäure aus.",
      "Den eingekochten Saft neben einem milderen Dicksaft probieren. Auch die Apfelsäure konzentriert sich."
    ]
  },
  "Brünnerling": {
    "press": [
      "Als Basis interessant, wenn der Most weder betont süss noch spitz wirken soll.",
      "Die milde Würze lässt Raum für einen herberen Partner wie den Waldhöfler.",
      "Mit einem kräftigen Essig probieren. Entscheidend ist, ob die feine Frucht auch im Abgang zu schmecken bleibt."
    ],
    "photoLink": "https://www.fructus.ch/wp-content/uploads/bruennerling_600px_pgrel_nis.png"
  },
  "Champagnerrenette": {
    "press": [
      "Ein kleiner Schuss im süssen Herbstmost bringt die weinige Säure gut zur Geltung.",
      "Für eine frische Mischung mit Maigold interessant. Den Zucker des Safts separat beurteilen.",
      "Eher auf der Essigseite einsetzen. Als Dicksaft könnte die Säure zu stark hervortreten."
    ]
  },
  "Elstar": {
    "press": [
      "Der saftige Elstar ist auch allein eine Kostprobe wert. Im Mischmost verbindet er Duft und Frische.",
      "Ein Kandidat für einen sortenreinen Vergleich mit dem würzigeren Jonathan.",
      "Den Duft des frischen Mosts mit dem eingekochten Saft vergleichen. Die feinen Noten können sich beim Erhitzen verlieren."
    ]
  },
  "Engishofer": {
    "press": [
      "Säure und Bitterkeit machen ihn zum spannenden Gegenstück eines milden Safts. Schluckweise beimischen.",
      "Als kleiner Anteil im Grundmost interessant. Beim Verkosten auf den herben Nachgeschmack achten.",
      "Eher im Essig als im Dicksaft ausprobieren. Beim Einkochen kann die Bitterkeit stärker auffallen."
    ],
    "photoLink": "https://www.fructus.ch/wp-content/uploads/engishofer_600pxpgrel_nis.jpg"
  },
  "Florina": {
    "press": [
      "Mit zunehmender Lagerdauer lohnt sich ein zweiter Pressversuch. Den süsser wirkenden Saft mit Glockenapfel vergleichen.",
      "Interessant für eine milde Mischung mit einem säurebetonten Mostapfel.",
      "Als süsse Komponente zum herben Apfelessig testen und auf den feinen Duft achten."
    ]
  },
  "Gelbjoggler": {
    "press": [
      "Unser Regenapfel gehört zu den frühen Mostäpfeln. Eine eigene Saftprobe zeigt, was ihn vom Klarapfel unterscheidet.",
      "Für einen Vergleich zwischen Sommer- und Herbstmost spannend. Den Duft vor und nach der Reifung festhalten.",
      "Eine kleine Portion Dicksaft separat verkosten. So zeigt sich, ob das eigene Aroma des Regenapfels erhalten bleibt."
    ],
    "photoLink": "https://data.prospecierara.ch/images/specie/detail/ob_11690_1.jpg"
  },
  "Glockenapfel": {
    "press": [
      "Seine frische Säure passt besonders gut zu süssen Lageräpfeln. Ein Vergleich im Oktober und im Januar lohnt sich.",
      "Für Grundmost mit klarer Frische interessant, etwa zusammen mit Florina.",
      "Mit süssem Dicksaft probieren und darauf achten, wie lange der säuerliche Eindruck anhält."
    ]
  },
  "Goldparmäne": {
    "press": [
      "Bei uns kommt die Goldparmäne normalerweise nicht in den Most. Für eine Kostprobe wäre die würzige Frucht besonders reizvoll.",
      "Eine kleine Vergleichsprobe könnte zeigen, ob ihre Würze die Gärung übersteht.",
      "Als Versuch mit mildem Essig interessant, solange man die feine Würze noch erkennt."
    ]
  },
  "Goro": {
    "press": [
      "Die milde Säure macht Goro zum passenden Begleiter eines kräftigen Septembermosts.",
      "Mit einem herben Saft vergleichen. Die Stärke des fertigen Essigs lässt sich aus der Süsse beim Reinbeissen nicht ablesen.",
      "Den süssen Saft als Dicksaft zu einem markanten Essig probieren."
    ],
    "photoLink": "https://data.prospecierara.ch/images/specie/detail/ob_11052_1.jpg"
  },
  "Granny Smith": {
    "press": [
      "Wenn ein Saft fast nur süss schmeckt, bringt diese grüne Sorte deutlich spürbare Frische.",
      "Für eine säurebetonte Mischung geeignet. Mit milderem Grundmost vergleichen.",
      "Zuerst auf der Essigseite testen, denn auch der eingekochte Saft kann ausgesprochen sauer wirken."
    ]
  },
  "Grauer Hordapfel": {
    "press": [
      "Die kleinen Thurgauer Früchte bringen feine Säure in den Most. Besonders interessant neben einem milden Heimenhofer.",
      "Als regionaler Mostapfel eine gute Wahl für einen Vergleich mit dem ebenfalls säuerlichen Waldhöfler.",
      "Mit einem hellen, milden Dicksaft verkosten, damit die feine Apfelnote erkennbar bleibt."
    ],
    "photoLink": "https://www.fructus.ch/wp-content/uploads/grauerhordapfel_600px-scaled.jpg"
  },
  "Heimenhofer": {
    "press": [
      "Ein guter Ausgangspunkt für eine späte Pressung. Von hier aus lässt sich die Mischung süsser oder herber gestalten.",
      "Als ausgewogene Basis interessant, um die Wirkung eines kleinen Anteils Engishofer zu beurteilen.",
      "Mit zwei unterschiedlich stark eingekochten Säften testen. Bei welchem bleibt die Frucht deutlicher?"
    ],
    "photoLink": "https://www.fructus.ch/wp-content/uploads/heimenhofer_mk-scaled.jpg"
  },
  "Idared": {
    "press": [
      "Als spätreifer Apfel eignet sich Idared für einen milden Mischmost mit würzigen Sorten.",
      "Für einen dezenten Grundmost denkbar. Jonathan bietet sich wegen der Verwandtschaft zum Vergleich an.",
      "Passt als milder Gegenpart zu einem deutlich würzigen Dicksaft."
    ]
  },
  "Jakob Lebel": {
    "press": [
      "Die saftige Frucht möglichst vor dem Mürbewerden pressen. Mit einem festen Apfel lässt sich die Saftausbeute vergleichen.",
      "Die leichte Säure macht ihn für eine Mischung mit kräftigerem Mostobst interessant.",
      "Einen Löffel Dicksaft neben frisch gekochtem Apfelmus probieren. Wie ähnlich schmecken die beiden?"
    ]
  },
  "James Grieve": {
    "press": [
      "Früh im September ist der Duft dieses Apfels besonders spannend. Den frischen Saft zuerst pur probieren.",
      "Eine kleine Einzelprobe zeigt, wie sich das Aroma des lockeren Fruchtfleischs verändert.",
      "Mit wenig Dicksaft degustieren und den Duft mit dem des frischen Safts vergleichen."
    ]
  },
  "Jonathan": {
    "press": [
      "Süsse, Säure und Würze kommen in einer Frucht zusammen. Das macht Jonathan auch sortenrein interessant.",
      "Ein guter Kandidat für einen würzigen Grundmost. Im Vergleich mit Idared auf den Nachhall achten.",
      "Mit einem milden Dicksaft beginnen, der die Würze des Essigs durchscheinen lässt."
    ]
  },
  "Kanadarenette": {
    "press": [
      "Eine aromatische Ergänzung zu zurückhaltenden Tafeläpfeln. Den Saft auch pur verkosten.",
      "Das kräftige Aroma macht einen eigenen Versuch neben einer milderen Renette interessant.",
      "Als Dicksaft probieren. Bleibt nach dem Einkochen neben der Süsse noch die typische Würze?"
    ]
  },
  "Klarapfel": {
    "press": [
      "Die kurze Saison im Juli spricht für eine rasche Pressung. Der frische Saft zeigt die frühe Säure besonders gut.",
      "Für einen eigenen Sommermost geeignet. Der Vergleich mit einem späten Mostapfel zeigt die Unterschiede im Duft.",
      "Eine kleine Menge als säuerlichen Dicksaft zu einem milden Essig testen."
    ]
  },
  "Königlicher Kurzstiel": {
    "press": [
      "Die Kombination aus Süsse und Würze lädt zu zwei Kostproben ein, direkt nach der Ernte und zur Genussreife im Dezember.",
      "Für eine aromatische Mischung interessant. Den vollreifen Saft mit einem früher gepressten vergleichen.",
      "Den würzigen Saft eingekocht zu einem schlichten Essig probieren und auf den Abgang achten."
    ],
    "photoLink": "https://data.prospecierara.ch/images/specie/detail/ob_11077_1.jpg"
  },
  "Maigold": {
    "press": [
      "Der süsse, saftige Schweizer Apfel passt gut zu säurereichen Sorten wie Boskoop.",
      "Als Ergänzung zu herbem Mostobst geeignet. Wie viel vergärbarer Zucker enthalten ist, zeigt erst die Messung.",
      "Ein Kandidat für den Dicksaft vom Holzherd. Mit einem kräftigen, gereiften Apfelessig vergleichen."
    ]
  },
  "René": {
    "press": [
      "Die säuerliche Frucht mit einem süssen Oktoberapfel wie Maigold verkosten. René und Regi führen wir getrennt.",
      "Als frische Ergänzung eines milden Grundmosts ausprobieren.",
      "Mit süssem Dicksaft abschmecken und prüfen, ob der säuerliche Eindruck angenehm nachklingt."
    ]
  },
  "Schneiderapfel": {
    "press": [
      "Ein klassischer Mostapfel für die Oktoberpressung. Der saftige Biss verbindet milde Würze und Frische.",
      "Als Basis für einen ausgewogenen Apfelessig interessant, auch im Vergleich mit dem herberen Engishofer.",
      "Sowohl im Dicksaft als auch im Essig einen Versuch wert. Beide zuerst getrennt degustieren."
    ],
    "photoLink": "https://data.prospecierara.ch/images/specie/detail/ob_11005_1.jpg"
  },
  "Usterapfel": {
    "press": [
      "Wo ein Most zu spitz schmeckt, kann der säurearme Usterapfel die Mischung abrunden.",
      "Mit einem säuerlichen Mostapfel vergleichen. Auch ein süss schmeckender Apfel kann einen kräftigen Essig ergeben.",
      "Besonders interessant für den Dicksaft. Seine Süsse lässt sich mit einem herben Essig ausbalancieren."
    ],
    "photoLink": "https://data.prospecierara.ch/images/specie/detail/ob_11131_1.jpg"
  },
  "Waldhöfler": {
    "press": [
      "Viel Saft in einer kleinen Frucht. Der herbe Ton kommt in einer Mischung mit Usterapfel besonders gut zur Geltung.",
      "Ein Kandidat für einen kräftigen Grundmost. Neben der Säure besonders auf das trockene Gefühl am Gaumen achten.",
      "Zuerst als Essig mit süssem Dicksaft probieren. Starkes Einkochen könnte die herbe Seite betonen."
    ],
    "photoLink": "https://data.prospecierara.ch/images/specie/detail/ob_11133_1.jpg"
  }
};
const additions=[
  {
    "name": "Ariva",
    "use": "Hofname",
    "taste": "Der Name allein reicht für die Bestimmung noch nicht aus. Besonders hilfreich wären das Etikett der Baumschule und ein Querschnitt mit dem Kernhaus.",
    "images": [],
    "press": [
      "Erst eine Saftprobe zeigt, ob Ariva eher Süsse oder Frische beisteuert.",
      "Ohne Angaben zum Saft ist die Eignung offen.",
      "Frischen und eingekochten Saft nebeneinander verkosten. Bleibt die Frucht erkennbar?"
    ]
  },
  {
    "name": "Blauacher",
    "use": "Thurgauer Mostapfel",
    "taste": "Als Vergleich dient der Blauacher Hessenreuter. Schon vor 1820 war er im Thurgau bekannt. Hellrote Streifen liegen auf grüner Schale. Das feste Fleisch schmeckt süss und weinsäuerlich. Pflückreif Anfang Oktober, lagerfähig bis März.",
    "url": "https://www.prospecierara.ch/pflanzen/sortenfinder/OB-11013",
    "source": "www.prospecierara.ch",
    "images": [],
    "press": [
      "Ein bewährter Mostapfel. Beim Pressen lohnt sich der Vergleich der Saftmenge mit dem saftigen Schneiderapfel.",
      "Für eine Mischung mit einem milderen Herbstapfel interessant.",
      "Die feine Würze zuerst mit wenig Dicksaft probieren."
    ]
  },
  {
    "name": "Bonapfel",
    "use": "Vergleich mit Bohnapfel",
    "taste": "Der Rheinische Bohnapfel wurde Mitte des 18. Jahrhunderts am Mittelrhein entdeckt. Klein bis mittelgross, dunkelrot auf gelbgrünem Grund und ausgesprochen sauer. Im Kühllager hält er bis Juni. Die Zuordnung unseres Hofnamens ist offen.",
    "url": "https://www.fructus.ch/sorten/aepfel/auswahl/bohnapfel/",
    "source": "www.fructus.ch",
    "images": [
      {
        "img": "https://upload.wikimedia.org/wikipedia/commons/thumb/6/64/Bohnapfel_(apple)_jm26577.jpg/960px-Bohnapfel_(apple)_jm26577.jpg",
        "url": "https://commons.wikimedia.org/wiki/File:Bohnapfel_(apple)_jm26577.jpg",
        "author": "Jörgens.mi / Wikipedia",
        "terms": "https://creativecommons.org/licenses/by-sa/3.0/",
        "license": "CC BY-SA 3.0",
        "caption": "Vergleichsbild"
      }
    ],
    "press": [
      "Als Spezialmostapfel bringt der Bohnapfel Säure in einen süssen Saft.",
      "Für einen kräftigen Grundmost interessant, besonders mit süssem Lagerobst.",
      "Eher mit süssem Dicksaft kombinieren, damit die Fruchtsäure nicht überwiegt."
    ]
  },
  {
    "name": "Frau Rotacher",
    "use": "Süss und würzig",
    "taste": "2026 bei uns gepflanzt. Die Sorte Fraurotacher wuchs schon 1743 in St. Gallen. Unter der karminroten Deckfarbe steckt festes, saftiges Fleisch mit wenig Säure.",
    "url": "https://www.prospecierara.ch/pflanzen/sortenfinder/OB-11047",
    "source": "www.prospecierara.ch",
    "images": [],
    "press": [
      "Als süsse Ergänzung zu herben Mostäpfeln interessant.",
      "Für einen milden Grundmost mit einer säuerlichen Sorte vergleichen.",
      "Die süsse Würze macht diese Sorte für eine erste Dicksaftprobe interessant."
    ]
  },
  {
    "name": "Grafensteiner",
    "use": "Gravensteiner",
    "taste": "Ein Sommerapfel, dessen Duft schon beim Aufschneiden auffällt. Von Ende August bis Mitte September reifen die Früchte. Für einen so frühen Apfel schmeckt er überraschend süss.",
    "url": "https://www.moehl.ch/de/herstellung/apfelsorten",
    "source": "www.moehl.ch",
    "images": [
      {
        "img": "https://upload.wikimedia.org/wikipedia/commons/thumb/5/57/Gravensteiner_(apple)_jm120648.jpg/960px-Gravensteiner_(apple)_jm120648.jpg",
        "url": "https://commons.wikimedia.org/wiki/File:Gravensteiner_(apple)_jm120648.jpg",
        "author": "Jörgens.mi / Wikipedia",
        "terms": "https://creativecommons.org/licenses/by-sa/3.0/",
        "license": "CC BY-SA 3.0",
        "caption": "Vergleichsbild"
      }
    ],
    "press": [
      "Für einen duftenden frühen Süssmost auch allein probieren.",
      "Eine eigene Sommerpressung bietet Gelegenheit, den Duft vor und nach der Gärung zu vergleichen.",
      "Das feine Aroma im eingekochten Saft mit dem frischen Most vergleichen."
    ]
  },
  {
    "name": "Kitz Orange",
    "use": "Hofname",
    "taste": "Eine mögliche Spur ist Kidds Orange. Diese Kreuzung aus Cox Orange und Red Delicious entstand 1912 in Neuseeland. Rote Deckfarbe und säuerliches Fleisch wären erste Anhaltspunkte. Die Zuordnung bleibt offen.",
    "url": "https://www.fructus.ch/sorten/aepfel/auswahl/kidds-orange/",
    "source": "www.fructus.ch",
    "images": [],
    "press": [
      "Falls sich die Spur bestätigt, als säuerlichen Tafelapfel im Mischmost prüfen.",
      "Erst nach einer Saftprobe einschätzen.",
      "Die Bezeichnung Orange allein sagt nichts über ein Zitrusaroma im Dicksaft aus."
    ]
  },
  {
    "name": "Lederapfel",
    "use": "Hofname",
    "taste": "Mehrere Sorten tragen Lederapfel im Namen. Besonders aufschlussreich ist die Form. Der Eierlederapfel zum Beispiel ist länglich. Auch die Verteilung der rauen Stellen auf der Schale hilft beim Vergleichen.",
    "url": "https://www.fructus.ch/sorten/aepfel/auswahl/eierlederapfel/",
    "source": "www.fructus.ch",
    "images": [],
    "press": [
      "Die Schale verrät wenig über die Saftmenge. Dafür die Ausbeute einer kleinen Pressung vergleichen.",
      "Süsse und Säure des Safts sind noch offen.",
      "Erst eine Kostprobe des Dicksafts zeigt, ob die Frucht genügend Aroma mitbringt."
    ]
  },
  {
    "name": "Regi",
    "use": "Hofname",
    "taste": "Regi und René sind auf unserer Hofliste zwei verschiedene Einträge. Für den Vergleich zählen die Pflückzeit, die Punkte auf der Schale und die Farbe des frisch angeschnittenen Fruchtfleischs.",
    "images": [],
    "press": [
      "Regi getrennt von René pressen und beide Säfte pur vergleichen.",
      "Die Eigenschaften von René lassen sich nicht auf Regi übertragen. Die Eignung bleibt offen.",
      "Für einen Vergleich beide Säfte gleich stark einkochen und auf den Duft achten."
    ]
  },
  {
    "name": "Sauergrauer",
    "use": "Bei uns im Most",
    "taste": "Für unseren Most ist der Sauergrauer besonders wichtig. Als Vergleich kommt der Berner Sauergrauech infrage, ein säurebetonter Saftapfel, der auch Weinapfel heisst. Die genaue Zuordnung ist noch offen.",
    "url": "https://www.fructus.ch/wp-content/uploads/sorten_guide_cider_fe-lowres.pdf#page=41",
    "source": "www.fructus.ch",
    "images": [],
    "press": [
      "Eine Mischung mit und ohne Sauergrauer zeigt seinen Beitrag am deutlichsten.",
      "Wenn der Saft so säurebetont ausfällt wie beim Sauergrauech, ist ein süsser Partner interessant.",
      "Mit Usterapfel als süssem Gegenstück verkosten und auf das Verhältnis von Süsse und Säure achten."
    ]
  },
  {
    "name": "Transparent",
    "use": "Hofname",
    "taste": "Wir führen Transparent und Klarapfel getrennt. Eine mögliche Vergleichssorte ist Transparent von Croncels, um 1869 in Frankreich in den Handel gebracht. Die frühe Frucht ist grüngelb und schmeckt ausgewogen.",
    "url": "https://www.fructus.ch/sorten/aepfel/auswahl/transparent-von-croncels/",
    "source": "www.fructus.ch",
    "images": [],
    "press": [
      "Transparent von Croncels eignet sich für Most. Die Zuordnung des Hofbaums bleibt offen.",
      "Bei ausgewogenem Saft wäre ein Vergleich mit dem säuerlichen Klarapfel interessant.",
      "Erst den Duft einer kleinen Dicksaftprobe beurteilen, bevor man die Sorte für eine Mischung auswählt."
    ]
  }
];
const fruit=baseFruit.map(f=>({...f,...notes[f.name]})).concat(additions);
const first=['Elstar','Boskoop','Idared','Klarapfel','James Grieve','Jonathan'];
const order=x=>first.includes(x.name)?first.indexOf(x.name):99;

const photos=x=>x.images||(x.photo?[x.photo]:[]);
const credits=[];
function photo(x,f){
 const priority=credits.length===0?'loading="eager" fetchpriority="high"':'loading="lazy"';
 const example=f.caption==='Vergleichsbild';
 credits.push(`<li><strong>${e(x.name)}</strong> · ${e(f.caption)}<br><a href="${e(f.url)}">${e(f.author)}</a> · <a href="${e(f.terms)}">${e(f.license)}</a></li>`);
 return `<figure><img ${priority} decoding="async" referrerpolicy="no-referrer" src="${e(f.img)}" alt="${example?'Vergleichsbild für '+e(x.name):e(x.name)+' · '+e(f.caption)}">${example?'<figcaption>Vergleichsbild</figcaption>':''}</figure>`;
}
function entry(x){
 const [main,...rest]=photos(x);
 const apple=!!x.images;
 const alias=x.name==='Gelbjoggler'?'Bei uns auch Regenapfel oder Regenöpfeli genannt. ':'';
 const short=x.name==='Berner Rose'?'Rosarot, dünnhäutig und saftig.':x.taste.split(/(?<=\.)\s/)[0];
 const more=main&&x.taste.startsWith(short)?x.taste.slice(short.length).trim():x.taste;
 const facts=apple?`<dl>${[['Herkunft',x.origin],['Saison',x.season],['Verwendung',x.use]].filter(([,v])=>v).map(([k,v])=>`<dt>${k}</dt><dd>${e(v)}</dd>`).join('')}</dl>`:'';
 const url=apple?x.url:x.source;
 const comparison=x.photo?.caption==='Vergleichsbild'||['Sibirische','Basler Röteli','Froschkönig (orange)','Süsse von Ungarn'].includes(x.name);
 const source=url?`<a class="sb-ref" href="${e(url)}">${comparison?'Zum Vergleich':'Quelle'} · ${e(apple?x.source:new URL(url).hostname.replace(/^www\./,''))}</a>`:'';
 const processing=apple&&x.press?'<h4>Most, Essig &amp; Balsamico</h4>'+x.press.map((body,i)=>'<p><strong>'+['Most','Essig','Balsamico'][i]+'</strong><br>'+e(body)+'</p>').join(''):'';
 const external=x.photoLink?'<p><a class="sb-ref" href="'+e(x.photoLink)+'">Vergleichsfoto ansehen ↗</a></p>':'';
 return `<article class="sb-entry${main?'':' sb-plain'}">
 ${main?photo(x,main)+'<h3>'+e(x.name)+'</h3><p>'+e(short)+'</p>':''}
 <details><summary>${main?'Mehr erfahren':e(x.name)}</summary>
 ${alias||more?'<p>'+e(alias+more)+'</p>':''}${x.name==='Berner Rosen'?'<p>2026 bei uns gepflanzt.</p>':''}${facts}${external}${processing}
 ${rest.map(f=>photo(x,f)).join('')}${source}</details></article>`;
}
function group(id,title,list){
 return `<section class="sb-part" id="${id}"><h2>${title}</h2>${[true,false].map(show=>{
 const items=list.filter(x=>!!photos(x).length===show);
 return items.length?`<div class="sb-grid${show?'':' sb-list'}">${items.map(entry).join('')}</div>`:'';
 }).join('')}</section>`;
}
export const book={
 title:'Sortenbuch – Äpfel und Tomaten aus Maischhausen',
 description:'Äpfel und Tomaten aus Maischhausen im Thurgau. Suche nach Sorten und Hofnamen, vergleiche Farben und Formen und entdecke Ideen für die Küche.',

 content:`<section class="container sb-book sb-gallery">
 <header><p class="sb-overline">Maischhausen · Thurgau</p><h1>Unser Sortenbuch</h1>
 <nav aria-label="Zum Kapitel"><a href="#aepfel">Äpfel <span>${fruit.length}</span></a><a href="#tomaten">Tomaten <span>${tomatoes.length}</span></a></nav></header>
 <div class="sb-find" hidden><label for="sb-search" class="sr-only">Sortenbuch durchsuchen</label><input id="sb-search" type="search" placeholder="Sorte, Geschmack oder Verwendung"><output aria-live="polite"></output></div>
 <div id="aepfel"><p>Im Sortenbuch stellen wir die Äpfel vom Hof vor. Welche 33 Sorten in unseren Apfelbalsamico kommen, kann je nach Abfüllung variieren.</p><p>Für unseren Apfelbalsamico kochen wir Süssmost auf dem Holzherd ein und mischen den Dicksaft mit gereiftem Apfelessig.</p><p>In den Porträts findest du Ideen für Most, Essig und Balsamico. Sie leiten sich aus den Eigenschaften der Früchte ab. Bei einigen Hofnamen ist die genaue Sorte noch offen.</p></div>
 ${group('apfelsorten','Äpfel',fruit.slice().sort((a,b)=>order(a)-order(b)||a.name.localeCompare(b.name,'de')))}
 <aside class="sb-end"><p class="sb-overline">Vom Baum ins Glas</p><h2>33 Apfelsorten.<br>Ein Balsamico.</h2><p>Das Sortenbuch zeigt eine Auswahl. Die Mischung variiert je nach Abfüllung.</p><a href="/produkte/apfelbalsamico">Apfelbalsamico entdecken&nbsp;→</a><a href="/genussreise-maischhausen">Zur Degustation&nbsp;→</a></aside>
 <section id="tomaten" class="sb-part">
 ${group('tomatensorten','Tomaten',tomatoes.slice(0,7))}
 <section class="sb-part sb-local"><p class="sb-overline">Hofnamen</p><p>Die genaue Sorte ist noch offen. Die Fotos zeigen vergleichbare Früchte.</p>
 ${group('tomatenfarben','Farbe und Wuchs',tomatoes.slice(7,13))}
 ${group('hofnamen','Weitere Hofnamen',tomatoes.slice(13))}</section></section>
 <a class="sb-return" href="#sb-search">Zurück zur Suche ↑</a>
 <details class="sb-sources"><summary>Bildnachweise und Lizenzen</summary><p>Die Sortenfotos stammen aus anderen Gärten und Sammlungen auf Wikimedia Commons. Der Bildausschnitt passt sich dem Bildschirm an.</p><ol>${credits.join('')}</ol><p>National Fruit Collection, Brogdale: Contains public sector information licensed under the Open Government Licence v2.0.</p></details></section>`
};
