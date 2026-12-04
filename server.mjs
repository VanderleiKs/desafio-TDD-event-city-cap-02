import { createServer } from 'node:http';
import service from './service.mjs';

const { db } = service.load();
const orm = db.client.orm.public;

const PG_INTEGRITY_VIOLATION = '23503';
const PG_FOREIGN_KEY_VIOLATION = '23503';

function isIntegrityViolation(error) {
  return error && (error.code === PG_INTEGRITY_VIOLATION || error.code === PG_FOREIGN_KEY_VIOLATION);
}

function sendJson(res, status, body, headers = {}) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(payload),
    ...headers,
  });
  res.end(payload);
}

function sendText(res, status, body) {
  res.writeHead(status, {
    'Content-Type': 'text/plain; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
  });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function parseId(raw) {
  if (!/^\d+$/.test(raw)) return null;
  return Number(raw);
}

function compareToIgnoreCase(a, b) {
  const x = a.toLowerCase();
  const y = b.toLowerCase();
  if (x < y) return -1;
  if (x > y) return 1;
  return 0;
}

async function handle(req, res) {
  const url = new URL(req.url, `http://${req.headers.host ?? 'localhost'}`);
  const { pathname } = url;

  // GET /cities
  if (pathname === '/cities' && req.method === 'GET') {
    const cities = await orm.City.all();
    cities.sort((a, b) => compareToIgnoreCase(a.name, b.name));
    sendJson(res, 200, cities.map((c) => ({ id: c.id, name: c.name })));
    return;
  }

  // POST /cities
  if (pathname === '/cities' && req.method === 'POST') {
    const body = JSON.parse((await readBody(req)) || '{}');
    const created = await orm.City.create({ name: body.name });
    const host = req.headers.host ?? 'localhost';
    const location = `http://${host}/cities/${created.id}`;
    sendJson(res, 201, { id: created.id, name: created.name }, { Location: location });
    return;
  }

  // DELETE /cities/{id}
  const cityDelete = pathname.match(/^\/cities\/(\d+)$/);
  if (cityDelete && req.method === 'DELETE') {
    const id = parseId(cityDelete[1]);
    const existing = await orm.City.first({ id });
    if (!existing) {
      sendText(res, 404, `Not found id: ${id}`);
      return;
    }
    try {
      await orm.City.where({ id }).delete();
    } catch (error) {
      if (isIntegrityViolation(error)) {
        sendText(res, 400, 'Data integrity violation id');
        return;
      }
      throw error;
    }
    res.writeHead(204);
    res.end();
    return;
  }

  // PUT /events/{id}
  const eventUpdate = pathname.match(/^\/events\/(\d+)$/);
  if (eventUpdate && req.method === 'PUT') {
    const id = parseId(eventUpdate[1]);
    const existing = await orm.Event.first({ id });
    if (!existing) {
      sendText(res, 404, `Not found id: ${id}`);
      return;
    }
    const body = JSON.parse((await readBody(req)) || '{}');
    try {
      const [updated] = await orm.Event.where({ id }).update({
        name: body.name,
        date: body.date,
        url: body.url,
        cityId: body.cityId,
      });
      sendJson(res, 200, {
        id: updated.id,
        name: updated.name,
        date: updated.date,
        url: updated.url,
        cityId: updated.cityId,
      });
    } catch (error) {
      if (isIntegrityViolation(error)) {
        sendText(res, 500, 'Data integrity violation');
        return;
      }
      throw error;
    }
    return;
  }

  sendText(res, 404, '');
}

const server = createServer((req, res) => {
  handle(req, res).catch((error) => {
    sendText(res, 500, error?.message ?? 'Internal server error');
  });
});

server.listen(service.port(), '0.0.0.0', () => {
  console.log(`city api listening on port ${service.port()}`);
});
