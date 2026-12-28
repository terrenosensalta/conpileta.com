import http from 'node:http';
import { readFile, writeFile, mkdir, rename } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.dirname(fileURLToPath(import.meta.url));
const folder = process.env.DATA_DIR || path.join(root, 'data');
const dbFile = path.join(folder, 'marketplace.json');
const html = await readFile(path.join(root, 'index.html'), 'utf8');
const start = html.indexOf('const DEFAULT_PROPERTIES = ') + 'const DEFAULT_PROPERTIES = '.length;
const end = html.indexOf('\n    const CATEGORIES', start);
const seed = Function(`return (${html.slice(start, end).trim().replace(/;$/, '')})`)();
await mkdir(folder, { recursive: true });
let db;
try { db = JSON.parse(await readFile(dbFile, 'utf8')); }
catch (error) { if (error.code !== 'ENOENT') throw error; db = { properties: seed, bookings: [] }; }
let writes = Promise.resolve();
function persist() {
  const snapshot = JSON.stringify(db, null, 2);
  writes = writes.then(async () => { await writeFile(dbFile + '.tmp', snapshot); await rename(dbFile + '.tmp', dbFile); });
  return writes;
}
function reply(res, status, value) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(value));
}
async function body(req) {
  let raw = '';
  for await (const chunk of req) { raw += chunk; if (raw.length > 100000) throw new Error('Solicitud demasiado grande'); }
  return JSON.parse(raw || '{}');
}
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  try {
    if (req.method === 'GET' && url.pathname === '/') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); return res.end(await readFile(path.join(root, 'index.html'), 'utf8'));
    }
    if (req.method === 'GET' && url.pathname === '/map.js') {
      res.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8' }); return res.end(await readFile(path.join(root, 'map.js'), 'utf8'));
    }
    if (req.method === 'GET' && url.pathname === '/api/properties') return reply(res, 200, db.properties);
    if (req.method === 'GET' && url.pathname === '/api/bookings') {
      return reply(res, 200, db.bookings.filter(b => b.clientId === url.searchParams.get('clientId')));
    }
    if (req.method === 'DELETE' && url.pathname.startsWith('/api/bookings/')) {
      const id = url.pathname.split('/').pop();
      const index = db.bookings.findIndex(b => b.id === id && b.clientId === url.searchParams.get('clientId'));
      if (index < 0) return reply(res, 404, { error: 'Reserva no encontrada.' });
      db.bookings.splice(index, 1); await persist(); return reply(res, 200, { ok: true });
    }
    if (req.method === 'POST' && url.pathname === '/api/properties') {
      const p = await body(req);
      if (!p.title?.trim() || !p.location?.trim() || !(p.pricePerHour > 0) || !(p.maxCapacity > 0)) return reply(res, 400, { error: 'Completá los datos del espacio.' });
      p.id = 'prop-' + randomUUID(); db.properties.unshift(p); await persist(); return reply(res, 201, p);
    }
    if (req.method === 'POST' && url.pathname === '/api/bookings') {
      const d = await body(req);
      const p = db.properties.find(x => x.id === d.propertyId);
      if (!p || !d.clientId || !/^\d{4}-\d{2}-\d{2}$/.test(d.date) || !/^\d{2}:\d{2}$/.test(d.startTime) || !Number.isInteger(d.hours) || d.hours < 2 || d.hours > 12 || !Number.isInteger(d.guests) || d.guests < 1 || d.guests > p.maxCapacity) return reply(res, 400, { error: 'Revisá los datos de la reserva.' });
      const minutes = t => { const [h,m] = t.split(':').map(Number); return h*60+m; };
      const a = minutes(d.startTime), z = a + d.hours*60;
      if (z > 1440 || new Date(`${d.date}T${d.startTime}:00`).getTime() < Date.now()) return reply(res, 400, { error: 'Elegí un horario futuro dentro del mismo día.' });
      if (db.bookings.some(b => b.propertyId === p.id && b.date === d.date && a < minutes(b.startTime)+b.hours*60 && z > minutes(b.startTime))) return reply(res, 409, { error: 'Ese horario ya está reservado.' });
      const base = p.pricePerHour*d.hours, extra = Math.max(0,d.guests-p.baseCapacity)*p.extraGuestFeePerHour*d.hours;
      const total = base+extra+p.cleaningFee+Math.round((base+extra)*0.1);
      const b = { id: 'RES-'+randomUUID().slice(0,8), clientId: d.clientId, propertyId: p.id, propertyTitle: p.title, location: p.location, lat: p.lat, lng: p.lng, photo: p.photosHost[0], date: d.date, startTime: d.startTime, hours: d.hours, guests: d.guests, totalPaid: 0, total, paymentMode: 'Pago al llegar', status: 'Confirmada · Pago al llegar', manual: p.manual };
      db.bookings.unshift(b); await persist(); return reply(res, 201, b);
    }
    return reply(res, 404, { error: 'No encontrado' });
  } catch (error) { return reply(res, 400, { error: error.message || 'No se pudo completar la solicitud.' }); }
});
const port = Number(process.env.PORT || 3000);
server.listen(port, '127.0.0.1', () => console.log(`conpileta.com disponible en http://localhost:${port}`));
