import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import {randomBytes} from 'node:crypto';
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {INITIAL_STORE_STATE} from './app/data/seed-data';
import {CustomerEnquiry, PublicStoreState} from './app/models/store.models';

interface PersistedDatabase extends PublicStoreState {
  enquiries: CustomerEnquiry[];
}

const browserDistFolder = join(import.meta.dirname, '../browser');
const dataRoot = join(process.cwd(), 'data');
const dbFilePath = join(dataRoot, 'store.json');

if (!existsSync(dataRoot)) {
  mkdirSync(dataRoot, {recursive: true});
}

function loadDatabase(): PersistedDatabase {
  if (!existsSync(dbFilePath)) {
    const initial: PersistedDatabase = {
      ...INITIAL_STORE_STATE,
      enquiries: [],
    };
    writeFileSync(dbFilePath, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  try {
    const raw = readFileSync(dbFilePath, 'utf8');
    const parsed = JSON.parse(raw) as Partial<PersistedDatabase>;
    return {
      categories: parsed.categories?.length
        ? parsed.categories
        : INITIAL_STORE_STATE.categories,
      products: Array.isArray(parsed.products)
        ? parsed.products
        : INITIAL_STORE_STATE.products,
      banners: Array.isArray(parsed.banners)
        ? parsed.banners
        : INITIAL_STORE_STATE.banners,
      gallery: Array.isArray(parsed.gallery)
        ? parsed.gallery
        : INITIAL_STORE_STATE.gallery,
      testimonials: Array.isArray(parsed.testimonials)
        ? parsed.testimonials
        : INITIAL_STORE_STATE.testimonials,
      storeInfo: parsed.storeInfo
        ? {
            ...INITIAL_STORE_STATE.storeInfo,
            ...parsed.storeInfo,
            about: {
              ...INITIAL_STORE_STATE.storeInfo.about,
              ...(parsed.storeInfo.about || {}),
            },
          }
        : INITIAL_STORE_STATE.storeInfo,
      enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries : [],
    };
  } catch {
    const fallback: PersistedDatabase = {
      ...INITIAL_STORE_STATE,
      enquiries: [],
    };
    writeFileSync(dbFilePath, JSON.stringify(fallback, null, 2), 'utf8');
    return fallback;
  }
}

function saveDatabase(db: PersistedDatabase): void {
  writeFileSync(dbFilePath, JSON.stringify(db, null, 2), 'utf8');
}

function cleanString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

const app = express();
const angularApp = new AngularNodeAppEngine();

app.use(express.json({limit: '1mb'}));

app.get('/api/config/public', (_req, res) => {
  res.json({
    googleMapsApiKey: process.env['VITE_GOOGLE_MAPS_API_KEY'] || '',
  });
});

app.get('/api/store', (_req, res) => {
  const db = loadDatabase();
  const publicData: PublicStoreState = {
    categories: db.categories,
    products: db.products,
    banners: db.banners,
    gallery: db.gallery,
    testimonials: db.testimonials,
    storeInfo: db.storeInfo,
  };
  res.json(publicData);
});

app.post('/api/enquiries', (req, res) => {
  const body = req.body as Record<string, unknown>;
  const name = cleanString(body['name'], 120);
  const phone = cleanString(body['phone'], 40);
  const email = cleanString(body['email'], 120);
  const productId = cleanString(body['productId'], 100);
  const productName = cleanString(body['productName'], 160);
  const message = cleanString(body['message'], 1500);

  if (!name || !phone || !message) {
    res.status(400).json({error: 'Name, phone number, and message are required.'});
    return;
  }

  const db = loadDatabase();
  const enquiry: CustomerEnquiry = {
    id: `enq-${Date.now()}-${randomBytes(3).toString('hex')}`,
    name,
    phone,
    email: email || undefined,
    productId: productId || undefined,
    productName: productName || undefined,
    message,
    status: 'new',
    createdAt: new Date().toISOString(),
  };
  db.enquiries.unshift(enquiry);
  if (db.enquiries.length > 500) {
    db.enquiries = db.enquiries.slice(0, 500);
  }
  saveDatabase(db);
  res.status(201).json({success: true, enquiryId: enquiry.id});
});

/**
 * Serve static files from /browser
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) =>
      response ? writeResponseToNodeResponse(response, res) : next(),
    )
    .catch(next);
});

if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

export const reqHandler = createNodeRequestHandler(app);
