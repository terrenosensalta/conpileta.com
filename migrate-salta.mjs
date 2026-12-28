import { readFile, writeFile, copyFile } from 'node:fs/promises';
import path from 'node:path';
const file = path.join(process.env.DATA_DIR || 'data', 'marketplace.json');
const html = await readFile('index.html', 'utf8');
const start = html.indexOf('const DEFAULT_PROPERTIES = ') + 'const DEFAULT_PROPERTIES = '.length;
const end = html.indexOf('\n    const CATEGORIES', start);
const seed = Function('return (' + html.slice(start, end).trim().replace(/;$/, '') + ')')();
const oldLocations = [
  'Palermo Hollywood, CABA', 'Nordelta (Barrio El Golf), Tigre',
  'Las Lomas, San Isidro', 'Canning, Ezeiza', 'Olivos, Vicente López',
  'Km 46 Panamericana, Pilar', 'City Bell, La Plata'
];
let db;
try { db = JSON.parse(await readFile(file, 'utf8')); }
catch (error) { if (error.code === 'ENOENT') { console.log('Sin datos existentes.'); process.exit(0); } throw error; }
let changed = 0;
db.properties = db.properties.map(p => {
  const i = seed.findIndex((s, index) => s.id === p.id && p.location === oldLocations[index]);
  if (i < 0) return p;
  changed++;
  return seed[i];
});
if (changed) {
  const backup = file + '.before-salta-' + Date.now() + '.bak';
  await copyFile(file, backup);
  await writeFile(file, JSON.stringify(db, null, 2));
  console.log(changed + ' espacios de ejemplo adaptados. Copia: ' + backup);
} else console.log('No hay ejemplos anteriores para migrar.');
