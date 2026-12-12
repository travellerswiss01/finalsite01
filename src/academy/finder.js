const entry = (title, use, dose, taste, products = [], link = '') => ({title, use, dose, taste, products, link});

export const vinegarTypes = {
  apple: entry('Apfelessig', 'In eine Vinaigrette rühren oder am Schluss über gebratenes Gemüse geben.', 'Für eine Vinaigrette mit einem Teil Essig und drei Teilen Öl beginnen und abschmecken.', {sweet: 1, acid: 3, intensity: 2}, ['apfelessig'], 'apfelessig'),
  pear: entry('Birnenessig', 'Mit Nussöl zu Blattsalat oder zu gedünsteten Birnen geben.', 'Mit einem Teelöffel für zwei Portionen beginnen.', {sweet: 1, acid: 2, intensity: 1}, ['birnenessig'], 'birnenessig'),
  appleBalsamic: entry('Apfelbalsamico', 'Am Schluss auf Hartkäse, geröstetes Gemüse oder gebratenes Fleisch träufeln.', 'Einige Tropfen pro Portion genügen für den ersten Versuch.', {sweet: 3, acid: 2, intensity: 3}, ['apfelbalsamico'], 'balsamico'),
  pearBalsamic: entry('Birnenbalsamico', 'Auf Birnen, Frischkäse oder ein mildes Dessert träufeln.', 'Mit wenigen Tropfen beginnen und erst nach dem Probieren nachdosieren.', {sweet: 3, acid: 1, intensity: 2}, ['birnen-balsamico'], 'balsamico'),
  flower: entry('Holunderblütenessig', 'Sparsam in eine helle Salatsauce für einen floralen Akzent geben.', 'Für eine kleine Schale Salat mit einem Teelöffel in der Sauce beginnen.', {sweet: 2, acid: 2, intensity: 1}, ['holunderbluten-essig'], 'fruchtessig'),
  sherry: entry('Sherryessig', 'Zu Pilzen, Hülsenfrüchten oder Tomaten geben, besonders in Gazpacho.', 'Mit einem Teelöffel für zwei Portionen beginnen und nach Geschmack erhöhen.', {sweet: 1, acid: 3, intensity: 3}, [], 'sherryessig'),
  wine: entry('Weinessig', 'Rotweinessig zu kräftigen Saucen und Fleisch wählen, Weissweinessig zu hellen Gerichten.', 'Eine Sauce mit einem Teelöffel abschmecken und nochmals probieren.', {sweet: 1, acid: 3, intensity: 2}, [], 'weinessig'),
  rice: entry('Reisessig', 'Ungesüssten Reisessig für Reis, Fisch, Gurken oder helle Dips verwenden.', 'Für Gurkensalat mit einem Teelöffel pro Portion beginnen. Für Sushi-Reis einem passenden Rezept folgen.', {sweet: 1, acid: 2, intensity: 1}, [], 'reisessig'),
  black: entry('Chinesischer schwarzer Essig', 'In einer Dip-Sauce zu Teigtaschen oder als Würze in einem Nudelgericht verwenden.', 'Mit einem Teelöffel im Dip beginnen und mit den übrigen Zutaten abschmecken.', {sweet: 2, acid: 2, intensity: 3}),
};

const scales = {1:'Wenig', 2:'Mittel', 3:'Viel'};
export const finderFields = {
  dish: {label:'Gericht', options:{salad:'Salat', cheese:'Käse', meat:'Fleisch', fish:'Fisch', vegetables:'Gemüse', fruit:'Früchte', dessert:'Dessert', marinade:'Marinade', drink:'Getränk', tasting:'Degustation', gift:'Geschenk'}},
  ingredient: {label:'Hauptzutat', options:{greens:'Blattsalat', roots:'Wurzelgemüse', tomato:'Tomaten', mushroom:'Pilze', beans:'Hülsenfrüchte', whitefish:'Weissfisch', salmon:'Lachs', beef:'Rind', poultry:'Geflügel', apple:'Apfel', pear:'Birne', berries:'Beeren', cream:'Rahm oder Glace', freshcheese:'Frischkäse', hardcheese:'Hartkäse', rice:'Reis', dumplings:'Teigtaschen', noodles:'Nudeln', cucumber:'Gurke'}},
  use: {label:'Verwendung', options:{dressing:'Dressing', dip:'Dip', finish:'Zum Abrunden', cook:'Deglacieren', marinate:'Marinieren', season:'Reis würzen', compare:'Zum Vergleich', shrub:'Shrub oder Schorle'}},
  preference: {label:'Aromavorliebe', options:{fruit:'Fruchtig', floral:'Floral', clean:'Zurückhaltend', savoury:'Würzig'}},
  sweetness: {label:'Gewünschte Süsse', options:scales},
  acidity: {label:'Gewünschte Säure', options:scales},
  intensity: {label:'Gewünschte Intensität', options:scales},
  occasion: {label:'Anlass', options:{daily:'Alltagsküche', guests:'Für Gäste', present:'Mitbringsel', tasting:'Vergleichsdegustation'}},
};

// Rank culinary compatibility first. The scores describe category preferences, and product availability never enters the ranking.
const dishes = {
  salad: ['apple','pear','wine','flower','sherry','rice','appleBalsamic'],
  cheese: ['appleBalsamic','pearBalsamic','pear','sherry'],
  meat: ['wine','sherry','appleBalsamic','apple','black'],
  fish: ['rice','wine','apple','pear'],
  vegetables: ['appleBalsamic','sherry','apple','rice','wine','pear'],
  fruit: ['pearBalsamic','appleBalsamic','pear','flower'],
  dessert: ['pearBalsamic','appleBalsamic','flower'],
  marinade: ['apple','wine','rice','sherry','black'],
  drink: ['apple','pear','flower'],
  tasting: ['apple','appleBalsamic','pearBalsamic','rice','sherry','black','wine','pear','flower'],
  gift: ['appleBalsamic','pearBalsamic','apple','sherry','black'],
};
const ingredients = {
  greens:['apple','flower','pear','wine'], roots:['appleBalsamic','sherry','apple'], tomato:['sherry','wine','appleBalsamic'],
  mushroom:['sherry','wine','black'], beans:['sherry','wine','apple'], whitefish:['rice','wine'], salmon:['rice','apple','wine'],
  beef:['wine','sherry','black','appleBalsamic'], poultry:['apple','wine','rice','appleBalsamic'], apple:['appleBalsamic','apple','pearBalsamic'],
  pear:['pearBalsamic','pear','appleBalsamic'], berries:['appleBalsamic','pearBalsamic','flower'], cream:['pearBalsamic','appleBalsamic'],
  freshcheese:['pearBalsamic','pear','flower'], hardcheese:['appleBalsamic','pearBalsamic','sherry'], rice:['rice','black'],
  dumplings:['black','rice'], noodles:['black','rice','sherry'], cucumber:['rice','apple','flower'],
};
const uses = {
  dressing:['apple','wine','pear','flower','sherry','rice'], dip:['black','rice','sherry'], finish:['appleBalsamic','pearBalsamic','sherry','black'],
  cook:['wine','sherry','apple','black'], marinate:['apple','wine','rice','sherry','black'], season:['rice'],
  compare:['apple','appleBalsamic','pearBalsamic','sherry','rice','black','wine','pear','flower'], shrub:['apple','pear','flower'],
};
const defaultUses = {drink:'shrub', marinade:'marinate', tasting:'compare'};
const useGuidance = {
  dressing: {use:'Den Essig zuerst mit Gewürzen verrühren, dann das Öl einarbeiten.', dose:'Für eine klassische Vinaigrette mit einem Teil Essig und drei Teilen Öl beginnen und abschmecken.'},
  dip: {use:'Den Essig mit den anderen Zutaten des Dips verrühren und schrittweise abschmecken.', dose:'Mit einem Teelöffel für ein kleines Schälchen beginnen.'},
  finish: {use:'Den Essig am Ende der Zubereitung über das fertige Gericht geben.', dose:'Mit einigen Tropfen pro Portion anfangen und nach dem Probieren nachdosieren.'},
  cook: {restrict:true, use:'Mit Essig und etwas Wasser oder Bouillon den Bratensatz lösen. Die Sauce kurz aufkochen und abschmecken.', dose:'Mit einem Teelöffel Essig für eine kleine Pfanne anfangen.'},
  marinate: {restrict:true, use:'Den Essig mit Öl und den Gewürzen der Marinade verrühren und vor dem Verwenden abschmecken.', dose:'Mit einem Teelöffel Essig für eine kleine Menge Marinade beginnen.'},
  season: {restrict:true, use:'Für Sushi-Reis Reisessig, Zucker und Salz nach Rezept mischen und unter den gekochten Reis heben.', dose:'Die Essigmenge auf die Menge Reis und das gewählte Rezept abstimmen.'},
  compare: {use:'Die Essige in getrennten Schälchen nebeneinander riechen und unter gleichen Bedingungen vergleichen.', dose:''},
  shrub: {restrict:true, use:'Für eine Schorle den Essig mit Wasser oder Saft mischen und abschmecken.', dose:'Mit wenigen Tropfen pro Glas beginnen und bei Bedarf nachdosieren.'},
};
const giftGuidance = {use:'Für ein Geschenk die Flaschengrösse und die bevorzugte Verwendung berücksichtigen. Zwei passende Sorten lassen sich als Set kombinieren.', dose:''};
const preferences = {fruit:['apple','pear','appleBalsamic','pearBalsamic'], floral:['flower'], clean:['rice','pear','apple'], savoury:['sherry','black','wine']};
const occasions = {daily:['apple','wine','rice'], guests:['sherry','appleBalsamic','pearBalsamic','black'], present:['appleBalsamic','pearBalsamic'], tasting:['apple','sherry','rice','black']};
const explanations = {
  apple: 'Fruchtige Säure belebt Dressings und setzt einen Gegenpol zu Öl oder Röstaromen.',
  pear: 'Birnenessig greift Kernobstnoten auf und passt zu Zutaten, deren Eigenaroma im Vordergrund bleiben soll.',
  appleBalsamic: 'Ein fruchtiger, süss-säuerlicher Akzent passt zu salzigen und gerösteten Aromen.',
  pearBalsamic: 'Der süss-säuerliche Akzent passt besonders gut zu milden, cremigen oder fruchtigen Komponenten.',
  flower: 'Die florale Note setzt einen gezielten Akzent bei milden, hellen Zutaten.',
  sherry: 'Die kräftige Würze hält mit herzhaften Zutaten wie Pilzen und Tomaten mit.',
  wine: 'Die klare, weinige Säure eignet sich zum Würzen und zum Ausbalancieren kräftiger Saucen.',
  rice: 'Ein zurückhaltender Reisessig lässt den Geschmack feiner Zutaten im Vordergrund und ist für Sushi-Reis die klassische Wahl.',
  black: 'Die dunkle, würzige Note setzt sich in herzhaften Dips durch und ergänzt Teigtaschen und Nudeln.',
};

export function finderSelection(values) {
  return Object.fromEntries(Object.entries(finderFields).flatMap(([key, field]) => {
    const value = values.get(key);
    return typeof value === 'string' && Object.hasOwn(field.options, value) ? [[key, value]] : [];
  }));
}

export function findVinegar(selection = {}) {
  const matching = (field, options) => typeof selection[field] === 'string' && Object.hasOwn(options, selection[field]) ? options[selection[field]] : null;
  const dish = matching('dish', dishes);
  const ingredient = matching('ingredient', ingredients);
  const purpose = matching('use', uses) ? selection.use : matching('dish', defaultUses);
  const use = purpose ? uses[purpose] : null;
  const guidance = purpose ? useGuidance[purpose] : selection.dish === 'gift' ? giftGuidance : null;
  const preference = matching('preference', preferences);
  const occasion = matching('occasion', occasions);
  const candidates = guidance?.restrict ? use : [...new Set([...(dish || []), ...(ingredient || []), ...(use || [])])];
  const ranked = (candidates.length ? candidates : Object.keys(vinegarTypes)).map((key, order) => {
    const type = vinegarTypes[key];
    const rank = (list, weight, step = 0.4) => list?.includes(key) ? weight - Math.min(7,list.indexOf(key)) * step : 0;
    const sensory = [['sweetness','sweet'],['acidity','acid'],['intensity','intensity']].reduce((total,[field,dimension]) => {
      const raw = selection[field];
      const valid = (typeof raw === 'string' || typeof raw === 'number') && Object.hasOwn(scales, raw);
      return total + (valid ? 2 - Math.abs(Number(raw)-type.taste[dimension]) * 2 : 0);
    },0);
    const preferenceStep = selection.preference === 'clean' ? 1.8 : 0.4;
    return {key,order,score:rank(dish,15)+rank(ingredient,18,1.5)+rank(use,19)+rank(preference,5,preferenceStep)+rank(occasion,4)+sensory};
  }).sort((a,b)=> b.score-a.score || a.order-b.order);
  return ranked.slice(0,3).map(({key}) => ({
    key,
    ...vinegarTypes[key],
    use: guidance?.use ?? vinegarTypes[key].use,
    dose: guidance?.dose ?? vinegarTypes[key].dose,
    reason: explanations[key],
  }));
}
