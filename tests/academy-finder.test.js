import test from 'node:test';
import assert from 'node:assert/strict';
import {findVinegar, finderSelection} from '../src/academy/finder.js';
import {finder} from '../src/academy/tools.js';

const scenarios = [
  ['Einfacher Alltagssalat', {dish:'salad', occasion:'daily'}, 'apple'],
  ['Vinaigrette zu Blattsalat', {dish:'salad', ingredient:'greens', use:'dressing'}, 'apple'],
  ['Blattsalat mit floraler Note', {dish:'salad', ingredient:'greens', use:'dressing', preference:'floral'}, 'flower'],
  ['Zurückhaltende Salatsauce mit geringer Säure', {dish:'salad', ingredient:'greens', use:'dressing', preference:'clean', acidity:'1', intensity:'1'}, 'pear'],
  ['Tomatensalat mit kräftiger Würze', {dish:'salad', ingredient:'tomato', use:'dressing', preference:'savoury'}, 'sherry'],
  ['Gurkensalat mit dezenter Säure', {dish:'salad', ingredient:'cucumber', use:'dressing', preference:'clean', intensity:'1'}, 'rice'],
  ['Säurebetontes Dressing für Gäste', {dish:'salad', use:'dressing', occasion:'guests', acidity:'3', intensity:'3'}, 'sherry'],
  ['Würziges Dressing ohne Hauptzutat', {use:'dressing', preference:'savoury', acidity:'3', intensity:'2'}, 'wine'],

  ['Hartkäse mit wenigen Tropfen Balsamico', {dish:'cheese', ingredient:'hardcheese', use:'finish'}, 'appleBalsamic'],
  ['Milder Frischkäse mit süssem Akzent', {dish:'cheese', ingredient:'freshcheese', use:'finish', sweetness:'3'}, 'pearBalsamic'],
  ['Frischkäse mit fruchtigem, wenig süssem Akzent', {dish:'cheese', ingredient:'freshcheese', preference:'fruit', sweetness:'1', intensity:'1'}, 'pear'],
  ['Hartkäse und kräftiges Aroma', {dish:'cheese', ingredient:'hardcheese', preference:'savoury', acidity:'3', intensity:'3'}, 'sherry'],
  ['Käseplatte ohne weitere Einschränkung', {dish:'cheese', occasion:'guests'}, 'appleBalsamic'],
  ['Frischkäsegericht mit abgelöschtem Bratensatz', {dish:'cheese', ingredient:'freshcheese', use:'cook', sweetness:'3'}, ['wine','sherry']],

  ['Rindsbraten ablöschen', {dish:'meat', ingredient:'beef', use:'cook'}, 'wine'],
  ['Rind mit würziger, kräftiger Sauce für Gäste', {dish:'meat', ingredient:'beef', use:'cook', preference:'savoury', occasion:'guests', intensity:'3'}, 'sherry'],
  ['Geflügel fruchtig marinieren', {dish:'meat', ingredient:'poultry', use:'marinate', preference:'fruit'}, 'apple'],
  ['Steak mit süss-säuerlichem Finish', {dish:'meat', ingredient:'beef', use:'finish', sweetness:'3'}, 'appleBalsamic'],
  ['Rind mit würzigem Dip und mittlerer Säure', {dish:'meat', ingredient:'beef', use:'dip', preference:'savoury', acidity:'2', sweetness:'2'}, 'black'],
  ['Alltagsmarinade ohne weitere Kriterien', {dish:'marinade', occasion:'daily'}, 'apple'],
  ['Marinade mit Birne und Wunsch nach Süsse', {dish:'marinade', ingredient:'pear', sweetness:'3'}, 'apple'],
  ['Kräftige würzige Marinade', {dish:'marinade', preference:'savoury', acidity:'3', intensity:'3'}, 'sherry'],

  ['Weissfisch mit zurückhaltender Würze', {dish:'fish', ingredient:'whitefish', preference:'clean'}, 'rice'],
  ['Lachs mit feinem Finish', {dish:'fish', ingredient:'salmon', use:'finish', preference:'clean'}, 'rice'],
  ['Helle Sauce zu Weissfisch ablöschen', {dish:'fish', ingredient:'whitefish', use:'cook'}, 'wine'],
  ['Lachs mild marinieren', {dish:'fish', ingredient:'salmon', use:'marinate', intensity:'1'}, 'rice'],
  ['Lachs mit fruchtig-säurebetonter Marinade', {dish:'fish', ingredient:'salmon', use:'marinate', preference:'fruit', acidity:'3'}, 'apple'],
  ['Fisch ohne weitere Kriterien', {dish:'fish'}, 'rice'],

  ['Sushi-Reis mit klarer Verwendungsangabe', {ingredient:'rice', use:'season'}, 'rice'],
  ['Sushi-Reis trotz intensiver, süsser Präferenz', {dish:'fish', ingredient:'rice', use:'season', sweetness:'3', intensity:'3', preference:'fruit'}, 'rice'],
  ['Sushi-Reis trotz widersprüchlichem Geschenk-Anlass', {dish:'gift', use:'season', occasion:'present'}, 'rice'],
  ['Würziger Dip zu Teigtaschen', {ingredient:'dumplings', use:'dip', preference:'savoury'}, 'black'],
  ['Milder Dip zu Teigtaschen', {ingredient:'dumplings', use:'dip', preference:'clean', intensity:'1'}, 'rice'],
  ['Nudeln mit kräftiger Würze abrunden', {ingredient:'noodles', use:'finish', preference:'savoury'}, 'black'],
  ['Reis als einziges Kriterium', {ingredient:'rice'}, 'rice'],
  ['Gurke als einziges Kriterium', {ingredient:'cucumber'}, 'rice'],

  ['Geröstete Wurzeln süss-säuerlich abrunden', {dish:'vegetables', ingredient:'roots', use:'finish', sweetness:'3'}, 'appleBalsamic'],
  ['Tomaten-Gazpacho würzen', {dish:'vegetables', ingredient:'tomato', use:'dressing', preference:'savoury'}, 'sherry'],
  ['Pilzpfanne für Gäste ablöschen', {dish:'vegetables', ingredient:'mushroom', use:'cook', occasion:'guests'}, 'sherry'],
  ['Hülsenfrüchte mit würzigem Finish', {dish:'vegetables', ingredient:'beans', use:'finish', preference:'savoury'}, 'sherry'],
  ['Gemüse in der Alltagsküche', {dish:'vegetables', occasion:'daily', sweetness:'1'}, 'apple'],
  ['Röstgemüse für Gäste', {dish:'vegetables', ingredient:'roots', occasion:'guests'}, 'appleBalsamic'],

  ['Birnen mild und fruchtig abrunden', {dish:'fruit', ingredient:'pear', use:'finish', preference:'fruit'}, 'pearBalsamic'],
  ['Apfel mit süss-säuerlichem Finish', {dish:'fruit', ingredient:'apple', use:'finish', sweetness:'3'}, 'appleBalsamic'],
  ['Beeren fruchtig abrunden', {dish:'fruit', ingredient:'berries', use:'finish', preference:'fruit'}, 'appleBalsamic'],
  ['Rahmglace mit mildem Essig', {dish:'dessert', ingredient:'cream', sweetness:'3', intensity:'2'}, 'pearBalsamic'],
  ['Beeren-Dessert mit kräftigem Finish', {dish:'dessert', ingredient:'berries', use:'finish', intensity:'3'}, 'appleBalsamic'],
  ['Dessert mit floraler Vorliebe', {dish:'dessert', preference:'floral', intensity:'1'}, 'flower'],

  ['Alltagsschorle auf Apfelbasis', {dish:'drink', ingredient:'apple', occasion:'daily'}, 'apple'],
  ['Birnenschorle', {dish:'drink', ingredient:'pear', use:'shrub', preference:'fruit'}, 'pear'],
  ['Beerenschorle mit floraler Vorliebe', {dish:'drink', ingredient:'berries', preference:'floral'}, 'flower'],
  ['Fruchtige Schorle ohne Angabe eines Gerichts', {ingredient:'apple', use:'shrub', preference:'fruit'}, 'apple'],
  ['Schorle mit starkem Süssewunsch', {dish:'drink', ingredient:'berries', sweetness:'3'}, 'flower'],

  ['Vergleichsdegustation mit fruchtigem Start', {dish:'tasting', use:'compare', occasion:'tasting', preference:'fruit'}, 'apple'],
  ['Degustation mit kräftiger, würziger Ausrichtung', {dish:'tasting', preference:'savoury', acidity:'3', intensity:'3'}, 'sherry'],
  ['Mitbringsel mit hoher Intensität', {dish:'gift', occasion:'present', intensity:'3'}, 'appleBalsamic'],
  ['Mildes, süss-säuerliches Mitbringsel', {dish:'gift', occasion:'present', sweetness:'3', acidity:'1', intensity:'2'}, 'pearBalsamic'],
  ['Mitbringsel für Liebhaber würziger Essige', {dish:'gift', preference:'savoury', acidity:'3', intensity:'3'}, 'sherry'],

  ['Fruchtige Vorliebe als einziges Kriterium', {preference:'fruit'}, 'apple'],
  ['Florale Vorliebe als einziges Kriterium', {preference:'floral'}, 'flower'],
  ['Zurückhaltendes Aroma als einziges Kriterium', {preference:'clean'}, 'rice'],
  ['Würzige Vorliebe als einziges Kriterium', {preference:'savoury'}, 'sherry'],
  ['Süsses, mildes Profil ohne Gericht', {sweetness:'3', acidity:'1', intensity:'2'}, 'pearBalsamic'],
];

for (const [title, fields, expected] of scenarios) {
  test(title, () => {
    const selection = finderSelection(new URLSearchParams(fields));
    assert.deepEqual(selection, fields);
    const results = findVinegar(selection);
    const preferred = Array.isArray(expected) ? expected : [expected];
    assert.ok(preferred.includes(results[0]?.key), `Erwartet ${preferred.join(' oder ')}. Reihenfolge: ${results.map(result => result.key).join(', ')}`);
    assert.ok(results.length >= 1 && results.length <= 3);
    assert.equal(new Set(results.map(result => result.key)).size, results.length);
    for (const result of results) {
      assert.ok(result.title && result.reason && result.use);
      assert.equal(typeof result.dose, 'string');
      assert.ok(Array.isArray(result.products));
    }
  });
}

test('Reis würzen begrenzt das Ergebnis auf Reisessig ohne Biottos-Angebot', () => {
  const results = findVinegar({dish:'gift', ingredient:'apple', use:'season', occasion:'present', preference:'fruit', sweetness:'3'});
  assert.deepEqual(results.map(result => result.key), ['rice']);
  assert.deepEqual(results[0].products, []);
  assert.match(results[0].use, /Sushi-Reis/);
  assert.match(results[0].dose, /Rezept/);
});

test('Sherryessig, Weinessig und schwarzer Essig erhalten bei fachlicher Eignung den ersten Platz', () => {
  for (const fields of [
    {dish:'salad', ingredient:'tomato', preference:'savoury'},
    {dish:'meat', ingredient:'beef', use:'cook'},
    {ingredient:'dumplings', use:'dip'},
  ]) {
    const [best] = findVinegar(fields);
    assert.ok(['sherry','wine','black'].includes(best.key));
    assert.deepEqual(best.products, []);
  }
});

test('Passender Apfelbalsamico führt zum eigenen Produkt', () => {
  const [best] = findVinegar({dish:'cheese', ingredient:'hardcheese', use:'finish'});
  assert.equal(best.key, 'appleBalsamic');
  assert.deepEqual(best.products, ['apfelbalsamico']);
});

test('Die ausdrücklich gewählte Verwendung beeinflusst Empfehlung und Zubereitung', () => {
  const fields = {dish:'cheese', ingredient:'freshcheese', sweetness:'3'};
  const [finishing] = findVinegar({...fields, use:'finish'});
  const cooking = findVinegar({...fields, use:'cook'});
  assert.equal(finishing.key, 'pearBalsamic');
  assert.ok(['wine','sherry'].includes(cooking[0].key));
  assert.ok(cooking.every(result => !result.key.endsWith('Balsamic')));
  assert.match(cooking[0].use, /Bratensatz/);
  assert.match(cooking[0].dose, /Pfanne/);
});

test('Getränke und Marinaden bieten nur Alternativen für denselben Zweck', () => {
  const drink = findVinegar({dish:'drink', ingredient:'berries', sweetness:'3'});
  assert.deepEqual(new Set(drink.map(result => result.key)), new Set(['apple','pear','flower']));
  assert.ok(drink.every(result => result.use.includes('Schorle')));
  const marinade = findVinegar({dish:'marinade', ingredient:'pear', sweetness:'3'});
  assert.ok(marinade.every(result => ['apple','wine','rice','sherry','black'].includes(result.key)));
  assert.ok(marinade.every(result => result.use.includes('Marinade')));
});

test('Parser akzeptiert nur konfigurierte Felder und exakt definierte URL-Werte', () => {
  const query = new URLSearchParams('gericht-finden=1&dish=fish&ingredient=rice&use=season&preference=constructor&sweetness=03&acidity=3&intensity=4&occasion=__proto__&unknown=x');
  assert.deepEqual(finderSelection(query), {dish:'fish', ingredient:'rice', use:'season', acidity:'3'});
  assert.deepEqual(finderSelection(new URLSearchParams('dish=&use=%3Cb%3E&sweetness=2.5&acidity=-1&intensity=+2')), {});
});

test('Parser wertet Mehrfachparameter stabil mit dem ersten Wert aus', () => {
  const query = new URLSearchParams('dish=fish&dish=dessert&ingredient=whitefish&ingredient=cream&use=invalid&use=season');
  assert.deepEqual(finderSelection(query), {dish:'fish', ingredient:'whitefish'});
});

test('Der Regelkern ignoriert nicht zugelassene direkte Werte und Typen', () => {
  const expected = findVinegar({dish:'salad'});
  assert.deepEqual(findVinegar({dish:'salad', ingredient:'__proto__', use:'constructor', sweetness:true, acidity:['1'], intensity:' 3 '}), expected);
  assert.deepEqual(findVinegar({dish:'salad', sweetness:2}), findVinegar({dish:'salad', sweetness:'2'}));
});

test('Gleiche Eingaben liefern wiederholbar dieselbe Reihenfolge', () => {
  const fields = {dish:'tasting', occasion:'guests', preference:'fruit'};
  assert.deepEqual(findVinegar(fields), findVinegar({preference:'fruit', occasion:'guests', dish:'tasting'}));
});

test('Im Formular bleibt eine fachlich passende Fremdempfehlung frei vom eigenen Geschenkangebot', () => {
  const params = new URLSearchParams('gericht-finden=1&dish=gift&occasion=present&use=season');
  const offeredHandles = [];
  const html = finder(params, [], new Map(), handles => {
    offeredHandles.push(...handles);
    return '';
  });
  assert.match(html, /<h2 id="ac-finder-result">Reisessig<\/h2>/);
  assert.match(html, /Für Sushi-Reis Reisessig/);
  assert.deepEqual(offeredHandles, []);
});

test('Im Formular erscheint das eigene Geschenkset bei passender Balsamico-Empfehlung', () => {
  const params = new URLSearchParams('gericht-finden=1&dish=gift&occasion=present');
  const offeredHandles = [];
  finder(params, [], new Map(), handles => {
    offeredHandles.push(...handles);
    return '';
  });
  assert.deepEqual(offeredHandles, ['apfelbalsamico','balsamico-duo']);
});

test('Ein Formular ohne gültige Kriterien zeigt eine Rückmeldung ohne Empfehlung', () => {
  const params = new URLSearchParams('gericht-finden=1&dish=unknown&use=prototype&acidity=9');
  const html = finder(params, [], new Map(), () => assert.fail('Ein ungültiges Formular darf keinen Kaufvorschlag auslösen.'));
  assert.match(html, /Wähle mindestens ein Kriterium/);
  assert.doesNotMatch(html, /id="ac-finder-result"/);
});
