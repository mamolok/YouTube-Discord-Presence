import http from 'node:http';
import { timingSafeEqual } from 'node:crypto';

export const PORT = 38743;

function matchesToken(header, token) {
  if (typeof header !== 'string') return false;
  const actual = Buffer.from(header);
  const expected = Buffer.from('Bearer ' + token);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

async function bodyJson(req) {
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > 8192) throw new Error('Too large');
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

export function makeServer({ token, extensionId, store, status, onChange }) {
  const origin = 'chrome-extension://' + extensionId;
  const server = http.createServer({ requestTimeout: 5000, headersTimeout: 5000, maxHeaderSize: 4096 }, async (req, res) => {
    const send = (code, data) => {
      res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
      res.end(JSON.stringify(data));
    };
    if (req.headers.origin !== origin || req.headers.host !== '127.0.0.1:' + PORT) {
      req.resume(); return send(403, { error: 'Origin denied' });
    }
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    if (req.method === 'OPTIONS') {
      res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
      res.writeHead(204);
      return res.end();
    }
    if (!matchesToken(req.headers.authorization, token)) { req.resume(); return send(401, { error: 'Pairing key invalid' }); }
    if (req.method === 'POST' && req.url === '/v1/status') { req.resume(); return send(200, status()); }
    if (req.method !== 'POST' || !['/v1/playback', '/v1/reset', '/v1/mood'].includes(req.url)) { req.resume(); return send(404, { error: 'Not found' }); }
    if (!/^application\/json(?:;|$)/i.test(req.headers['content-type'] || '')) { req.resume(); return send(415, { error: 'JSON required' }); }
    try {
      const body = await bodyJson(req);
      if (req.url === '/v1/reset') store.clear();
      else if (req.url === '/v1/mood') store.setMood(body.mood);
      else store.set(body);
      onChange?.(req.url === '/v1/mood');
      send(200, { ok: true });
    } catch { if (!res.destroyed) send(400, { error: 'Invalid request' }); }
  });
  server.maxConnections = 16;
  return server;
}
