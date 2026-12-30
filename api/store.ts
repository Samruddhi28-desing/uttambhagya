import {readFileSync} from 'node:fs';
import {join} from 'node:path';

interface ApiRequest {
  method?: string;
}

interface ApiResponse {
  setHeader(name: string, value: string): void;
  status(code: number): ApiResponse;
  json(body: unknown): void;
}

export default function handler(_req: ApiRequest, res: ApiResponse): void {
  res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=300');
  try {
    const raw = readFileSync(join(process.cwd(), 'data', 'store.json'), 'utf8');
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    res.status(200).json({
      categories: parsed['categories'] ?? [],
      products: parsed['products'] ?? [],
      banners: parsed['banners'] ?? [],
      gallery: parsed['gallery'] ?? [],
      testimonials: parsed['testimonials'] ?? [],
      storeInfo: parsed['storeInfo'] ?? {},
    });
  } catch {
    res.status(500).json({error: 'Unable to load store data'});
  }
}
