const fs = require('node:fs');
const path = require('node:path');

function toNullablePositiveNumber(val) {
  if (val === null || val === undefined || val === '') return null;
  const num = Number(val);
  return Number.isFinite(num) && num > 0 ? Math.round(num) : null;
}

module.exports = function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store, max-age=0');

  if (req.method && req.method !== 'GET' && req.method !== 'HEAD') {
    res.statusCode = 405;
    res.end(JSON.stringify({ error: 'Method not allowed' }));
    return;
  }

  try {
    const storePath = path.join(process.cwd(), 'data', 'store.json');
    const raw = fs.readFileSync(storePath, 'utf8');
    const parsed = JSON.parse(raw);
    const m = parsed && parsed.metalRates ? parsed.metalRates : {};

    const gold24kPer10g = toNullablePositiveNumber(m.gold24kPer10g);
    const gold24k995Per10g = toNullablePositiveNumber(m.gold24k995Per10g);
    const gold22kPer10g = toNullablePositiveNumber(m.gold22kPer10g);
    const gold18kPer10g = toNullablePositiveNumber(m.gold18kPer10g);
    const silverPer1kg = toNullablePositiveNumber(m.silverPer1kg);
    const silverPer10g =
      toNullablePositiveNumber(m.silverPer10g) ??
      (silverPer1kg !== null ? Math.round(silverPer1kg / 100) : null);

    const available = Boolean(
      gold24kPer10g !== null ||
        gold24k995Per10g !== null ||
        gold22kPer10g !== null ||
        gold18kPer10g !== null ||
        silverPer1kg !== null ||
        silverPer10g !== null,
    );

    res.statusCode = 200;
    res.end(
      JSON.stringify({
        available,
        gold24kPer10g,
        gold24k995Per10g,
        gold22kPer10g,
        gold18kPer10g,
        silverPer1kg,
        silverPer10g,
        updatedAt: typeof m.updatedAt === 'string' ? m.updatedAt : '',
        note: typeof m.note === 'string' ? m.note : '',
        source: 'manual',
      }),
    );
  } catch {
    res.statusCode = 200;
    res.end(
      JSON.stringify({
        available: false,
        gold24kPer10g: null,
        gold24k995Per10g: null,
        gold22kPer10g: null,
        gold18kPer10g: null,
        silverPer1kg: null,
        silverPer10g: null,
        updatedAt: '',
        note: '',
        source: 'manual',
      }),
    );
  }
};
