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
import {
  CustomerEnquiry,
  GoogleReview,
  GoogleReviewsResponse,
  MetalRatesResponse,
  PublicStoreState,
} from './app/models/store.models';

interface PersistedDatabase extends PublicStoreState {
  metalRates?: MetalRatesResponse;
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
      metalRates: parsed.metalRates,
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

// Cache Google Places API (New) reviews in memory (6h success, 15s transient failure)
let cachedReviews: {data: GoogleReviewsResponse; expiresAt: number} | null = null;
const REVIEWS_SUCCESS_TTL_MS = 1000 * 60 * 60 * 6;
const REVIEWS_FAILURE_TTL_MS = 15_000;

interface PlacesReviewPayload {
  rating?: number;
  relativePublishTimeDescription?: string;
  text?: {text?: string};
  originalText?: {text?: string};
  googleMapsUri?: string;
  flagContentUri?: string;
  authorAttribution?: {
    displayName?: string;
    uri?: string;
    photoUri?: string;
  };
}

interface PlacesPlacePayload {
  displayName?: {text?: string};
  rating?: number;
  userRatingCount?: number;
  googleMapsUri?: string;
  googleMapsLinks?: {
    reviewsUri?: string;
    writeAReviewUri?: string;
  };
  location?: {
    latitude?: number;
    longitude?: number;
  };
  reviews?: PlacesReviewPayload[];
}

interface PlacesSearchPayload {
  places?: PlacesPlacePayload[];
  error?: {
    code?: number;
    status?: string;
    message?: string;
  };
}

async function fetchLiveGoogleReviews(
  defaultMapUrl: string,
  bypassCache = false,
): Promise<GoogleReviewsResponse> {
  const now = Date.now();
  if (!bypassCache && cachedReviews && cachedReviews.expiresAt > now) {
    return cachedReviews.data;
  }

  const apiKey = (
    process.env['VITE_GOOGLE_MAPS_API_KEY'] ||
    process.env['GOOGLE_MAPS_API_KEY'] ||
    ''
  ).trim();
  if (!apiKey) {
    return {
      available: false,
      reason: 'no_key',
      googleMapsUri: defaultMapUrl,
      reviews: [],
    };
  }

  try {
    const response = await fetch('https://places.googleapis.com/v1/places:searchText', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': apiKey,
        'X-Goog-FieldMask':
          'places.displayName,places.rating,places.userRatingCount,places.googleMapsUri,places.googleMapsLinks.reviewsUri,places.googleMapsLinks.writeAReviewUri,places.location,places.reviews',
      },
      body: JSON.stringify({
        textQuery: 'Uttambhagya Jewellers Bazar Peth Chawdi Chowk Manchar Pune Maharashtra',
        maxResultCount: 1,
      }),
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
      console.warn(`[google-reviews] Places API returned HTTP ${response.status}`);
      let reason: GoogleReviewsResponse['reason'] = 'error';
      if (response.status === 429) {
        reason = 'quota';
      } else if (response.status === 403) {
        reason = 'permission';
      } else if (response.status === 400) {
        reason = 'demo_key_restricted';
      }
      const fallback: GoogleReviewsResponse = {
        available: false,
        reason,
        googleMapsUri: defaultMapUrl,
        reviews: [],
      };
      cachedReviews = {data: fallback, expiresAt: now + REVIEWS_FAILURE_TTL_MS};
      return fallback;
    }

    const payload = (await response.json()) as PlacesSearchPayload;
    const place = payload.places?.[0];
    if (!place) {
      const notFound: GoogleReviewsResponse = {
        available: false,
        reason: 'not_found',
        googleMapsUri: defaultMapUrl,
        reviews: [],
      };
      cachedReviews = {data: notFound, expiresAt: now + REVIEWS_FAILURE_TTL_MS};
      return notFound;
    }

    const mappedReviews: GoogleReview[] = (place.reviews || [])
      .map((r) => ({
        authorName: r.authorAttribution?.displayName?.trim() || 'Google User',
        authorUri: r.authorAttribution?.uri,
        authorPhotoUri: r.authorAttribution?.photoUri,
        rating: typeof r.rating === 'number' ? r.rating : 0,
        text: (r.text?.text || r.originalText?.text || '').trim(),
        relativePublishTimeDescription: r.relativePublishTimeDescription,
        googleMapsUri: r.googleMapsUri || place.googleMapsLinks?.reviewsUri || place.googleMapsUri || defaultMapUrl,
        flagContentUri: r.flagContentUri,
      }))
      .filter((r) => r.text.length > 0 || r.rating > 0);

    const lat = place.location?.latitude;
    const lng = place.location?.longitude;
    const hasCoords =
      typeof lat === 'number' &&
      Number.isFinite(lat) &&
      typeof lng === 'number' &&
      Number.isFinite(lng);

    const result: GoogleReviewsResponse = {
      available: mappedReviews.length > 0,
      reason: mappedReviews.length > 0 ? undefined : 'no_reviews',
      placeName: place.displayName?.text,
      rating: typeof place.rating === 'number' ? place.rating : undefined,
      userRatingCount:
        typeof place.userRatingCount === 'number' ? place.userRatingCount : undefined,
      googleMapsUri: place.googleMapsUri || defaultMapUrl,
      reviewsUri: place.googleMapsLinks?.reviewsUri || place.googleMapsUri || defaultMapUrl,
      writeAReviewUri: place.googleMapsLinks?.writeAReviewUri || place.googleMapsUri || defaultMapUrl,
      location: hasCoords ? {latitude: lat, longitude: lng} : undefined,
      reviews: mappedReviews,
    };

    cachedReviews = {
      data: result,
      expiresAt: now + (result.available ? REVIEWS_SUCCESS_TTL_MS : REVIEWS_FAILURE_TTL_MS),
    };
    return result;
  } catch {
    const errRes: GoogleReviewsResponse = {
      available: false,
      reason: 'error',
      googleMapsUri: defaultMapUrl,
      reviews: [],
    };
    cachedReviews = {data: errRes, expiresAt: now + 60_000};
    return errRes;
  }
}

const app = express();
const angularApp = new AngularNodeAppEngine();

app.use(express.json({limit: '1mb'}));

app.get('/api/config/public', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.json({
    googleMapsApiKey:
      (process.env['VITE_GOOGLE_MAPS_API_KEY'] || process.env['GOOGLE_MAPS_API_KEY'] || '').trim(),
  });
});

function toNullablePositiveNumber(val: unknown): number | null {
  if (val === null || val === undefined || val === '') {
    return null;
  }
  const num = Number(val);
  return Number.isFinite(num) && num > 0 ? Math.round(num) : null;
}

function getManualMetalRates(): MetalRatesResponse {
  const db = loadDatabase();
  const m = db.metalRates;
  const gold24kPer10g = toNullablePositiveNumber(m?.gold24kPer10g);
  const gold24k995Per10g = toNullablePositiveNumber(m?.gold24k995Per10g);
  const gold22kPer10g = toNullablePositiveNumber(m?.gold22kPer10g);
  const gold18kPer10g = toNullablePositiveNumber(m?.gold18kPer10g);
  const silverPer1kg = toNullablePositiveNumber(m?.silverPer1kg);
  const silverPer10g =
    toNullablePositiveNumber(m?.silverPer10g) ??
    (silverPer1kg !== null ? Math.round(silverPer1kg / 100) : null);

  const available = Boolean(
    gold24kPer10g !== null ||
      gold24k995Per10g !== null ||
      gold22kPer10g !== null ||
      gold18kPer10g !== null ||
      silverPer1kg !== null ||
      silverPer10g !== null,
  );

  return {
    available,
    gold24kPer10g,
    gold24k995Per10g,
    gold22kPer10g,
    gold18kPer10g,
    silverPer1kg,
    silverPer10g,
    updatedAt: typeof m?.updatedAt === 'string' ? m.updatedAt : '',
    note: typeof m?.note === 'string' ? m.note : '',
    source: 'manual',
  };
}

app.get('/api/google-reviews', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  const db = loadDatabase();
  const defaultMapUrl = db.storeInfo.mapUrl || 'https://share.google/JYOWfkQmNNIbPhpCI';
  const bypassCache = req.query['refresh'] === '1';
  const data = await fetchLiveGoogleReviews(defaultMapUrl, bypassCache);
  res.json(data);
});

app.get('/api/metal-rates', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.json(getManualMetalRates());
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
app.use(async (req, res, next) => {
  try {
    let requestContext: Record<string, unknown> | undefined;
    const path = (req.path || '').toLowerCase();
    if (path.startsWith('/testimonials') || path.startsWith('/location')) {
      const db = loadDatabase();
      const defaultMapUrl = db.storeInfo.mapUrl || 'https://share.google/JYOWfkQmNNIbPhpCI';
      const googleReviews = await fetchLiveGoogleReviews(defaultMapUrl);
      requestContext = {googleReviews};
    } else if (path === '/' || path === '') {
      const metalRates = getManualMetalRates();
      requestContext = {metalRates};
    }
    const response = await angularApp.handle(req, requestContext);
    if (response) {
      await writeResponseToNodeResponse(response, res);
      return;
    }
    next();
  } catch (err) {
    next(err);
  }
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
