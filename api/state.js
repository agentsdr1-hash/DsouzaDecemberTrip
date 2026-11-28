// Shared family state, stored as one Redis hash in Upstash (Vercel Marketplace).
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const HASH = 'sawasdee:state';

async function redis(cmd) {
  const r = await fetch(URL_, {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmd),
  });
  if (!r.ok) throw new Error(`redis ${r.status}`);
  return (await r.json()).result;
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!URL_ || !TOKEN) return res.status(503).json({ error: 'storage_not_configured' });
  try {
    if (req.method === 'GET') {
      const arr = (await redis(['HGETALL', HASH])) || [];
      const state = {};
      for (let i = 0; i < arr.length; i += 2) {
        try { state[arr[i]] = JSON.parse(arr[i + 1]); } catch {}
      }
      return res.status(200).json({ state, needCode: Boolean(process.env.TRIP_CODE) });
    }
    if (req.method === 'POST') {
      if (process.env.TRIP_CODE && req.headers['x-trip-code'] !== process.env.TRIP_CODE) {
        return res.status(401).json({ error: 'bad_code' });
      }
      const { k, v } = req.body || {};
      if (typeof k !== 'string' || !/^[a-z0-9-]{1,40}$/i.test(k)) return res.status(400).json({ error: 'bad_key' });
      const json = JSON.stringify(v ?? null);
      if (json.length > 200000) return res.status(413).json({ error: 'too_big' });
      await redis(['HSET', HASH, k, json]);
      return res.status(200).json({ ok: true });
    }
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).end();
  } catch (e) {
    return res.status(502).json({ error: 'storage_error' });
  }
}
