import {readFileSync, writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

const packageRoot = process.argv[2];
if (!packageRoot) {
 throw new Error('Bitte den Pfad zum Arbeitsordner mit den Kartenpaketen angeben. Siehe docs/academy-cartography.md.');
}

const require = createRequire(resolve(packageRoot, 'package.json'));
const {geoEqualEarth, geoGraticule, geoPath} = await import(pathToFileURL(require.resolve('d3-geo')).href);
const {feature} = require('topojson-client');
const topology = JSON.parse(readFileSync(require.resolve('@cublya/world-atlas/countries-independent-50m.json'), 'utf8'));
const countries = topology.objects.countries;
const width = 1200;
const height = 600;
const sphere = {type:'Sphere'};
const projection = geoEqualEarth().precision(0.2).fitExtent([[15, 15], [width - 15, height - 15]], sphere);
const toPath = geoPath(projection).digits(1);
const countryPaths = feature(topology, countries).features.map(country => [
 country.properties.isoA2 === '-99' ? null : country.properties.isoA2,
 toPath(country)
]).filter(([, path]) => path);

const map = {
 width,
 height,
 scale:projection.scale(),
 translate:projection.translate(),
 sphere:toPath(sphere),
 graticule:toPath(geoGraticule().step([30, 30])()),
 countries:countryPaths
};

const output = new URL('../public/assets/academy-map-data.js', import.meta.url);
writeFileSync(output, '/* Natural Earth 5.1.2, Admin 0, 1:50m, public domain. See docs/academy-cartography.md. */\nexport default ' + JSON.stringify(map) + ';\n');
