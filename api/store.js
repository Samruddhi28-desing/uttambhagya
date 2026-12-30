const fs = require('node:fs');
const path = require('node:path');

module.exports = function handler(_req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=300');
  try {
    const storePath = path.join(process.cwd(), 'data', 'store.json');
    const raw = fs.readFileSync(storePath, 'utf8');
    const parsed = JSON.parse(raw);
    res.statusCode = 200;
    res.end(
      JSON.stringify({
        categories: parsed.categories || [],
        products: parsed.products || [],
        banners: parsed.banners || [],
        gallery: parsed.gallery || [],
        testimonials: parsed.testimonials || [],
        storeInfo: parsed.storeInfo || {},
      }),
    );
  } catch {
    res.statusCode = 500;
    res.end(JSON.stringify({ error: 'Unable to load store data' }));
  }
};
