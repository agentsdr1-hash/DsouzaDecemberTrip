// Family photo upload to Vercel Blob. The page shrinks photos to JPEG before sending.
import { put } from '@vercel/blob';

const MAX = 4_000_000; // Vercel function request bodies are capped at 4.5 MB

async function readBody(req) {
  const chunks = [];
  let size = 0;
  for await (const c of req) {
    size += c.length;
    if (size > MAX) throw Object.assign(new Error('too_big'), { status: 413 });
    chunks.push(c);
  }
  return Buffer.concat(chunks);
}

export default async function handler(req, res) {
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).end(); }
  if (!process.env.BLOB_READ_WRITE_TOKEN) return res.status(503).json({ error: 'blob_not_configured' });
  if (process.env.TRIP_CODE && req.headers['x-trip-code'] !== process.env.TRIP_CODE) {
    return res.status(401).json({ error: 'bad_code' });
  }
  const type = String(req.headers['content-type'] || '');
  if (!/^image\/(jpeg|png|webp)$/.test(type)) return res.status(415).json({ error: 'images_only' });
  try {
    const body = await readBody(req);
    const name = `photos/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${type.split('/')[1]}`;
    const blob = await put(name, body, { access: 'public', contentType: type });
    return res.status(200).json({ url: blob.url });
  } catch (e) {
    return res.status(e.status || 500).json({ error: e.status === 413 ? 'too_big' : 'upload_failed' });
  }
}
