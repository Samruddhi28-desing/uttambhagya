import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express, {NextFunction, Request, Response} from 'express';
import {createHmac, randomBytes, scryptSync, timingSafeEqual} from 'node:crypto';
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {INITIAL_STORE_STATE} from './app/data/seed-data';
import {
  CustomerEnquiry,
  CustomerTestimonial,
  GalleryItem,
  HomepageBanner,
  JewelleryProduct,
  PublicStoreState,
  StoreInfo,
} from './app/models/store.models';

interface PersistedDatabase extends PublicStoreState {
  enquiries: CustomerEnquiry[];
  adminPasscodeHash: string;
}

const browserDistFolder = join(import.meta.dirname, '../browser');
const dataRoot = join(process.cwd(), 'data');
const uploadsDir = join(dataRoot, 'uploads');
const dbFilePath = join(dataRoot, 'store.json');

if (!existsSync(dataRoot)) {
  mkdirSync(dataRoot, {recursive: true});
}
if (!existsSync(uploadsDir)) {
  mkdirSync(uploadsDir, {recursive: true});
}

const TOKEN_SECRET =
  process.env['ADMIN_TOKEN_SECRET'] || randomBytes(32).toString('hex');

function hashPasscode(passcode: string): string {
  const salt = randomBytes(16).toString('hex');
  const derived = scryptSync(passcode, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPasscode(passcode: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derivedBuf = scryptSync(passcode, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return timingSafeEqual(keyBuf, derivedBuf);
}

function loadDatabase(): PersistedDatabase {
  const defaultCode = process.env['ADMIN_ACCESS_CODE'] || 'UBJ@Manchar';
  if (!existsSync(dbFilePath)) {
    const initial: PersistedDatabase = {
      ...INITIAL_STORE_STATE,
      enquiries: [],
      adminPasscodeHash: hashPasscode(defaultCode),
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
      adminPasscodeHash:
        parsed.adminPasscodeHash || hashPasscode(defaultCode),
    };
  } catch {
    const fallback: PersistedDatabase = {
      ...INITIAL_STORE_STATE,
      enquiries: [],
      adminPasscodeHash: hashPasscode(defaultCode),
    };
    writeFileSync(dbFilePath, JSON.stringify(fallback, null, 2), 'utf8');
    return fallback;
  }
}

function saveDatabase(db: PersistedDatabase): void {
  writeFileSync(dbFilePath, JSON.stringify(db, null, 2), 'utf8');
}

function signToken(expiresAt: number): string {
  const payload = Buffer.from(JSON.stringify({role: 'owner', exp: expiresAt})).toString('base64url');
  const sig = createHmac('sha256', TOKEN_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  if (!payload || !sig) return false;
  const expected = createHmac('sha256', TOKEN_SECRET).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
    return false;
  }
  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return decoded.role === 'owner' && typeof decoded.exp === 'number' && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers['authorization'];
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({error: 'Unauthorized: Please sign in to the Admin Dashboard.'});
    return;
  }
  const token = authHeader.slice(7).trim();
  if (!verifyToken(token)) {
    res.status(401).json({error: 'Session expired or invalid. Please sign in again.'});
    return;
  }
  next();
}

function cleanString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

const app = express();
const angularApp = new AngularNodeAppEngine();

app.use(express.json({limit: '25mb'}));
app.use('/uploads', express.static(uploadsDir, {maxAge: '7d'}));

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

app.post('/api/admin/login', (req, res) => {
  const body = req.body as Record<string, unknown>;
  const passcode = typeof body['passcode'] === 'string' ? body['passcode'] : '';
  if (!passcode) {
    res.status(400).json({error: 'Please enter the admin passcode.'});
    return;
  }
  const db = loadDatabase();
  const envOverride = process.env['ADMIN_ACCESS_CODE'];
  const validStored = verifyPasscode(passcode, db.adminPasscodeHash);
  const validEnv = Boolean(envOverride && passcode === envOverride);

  if (!validStored && !validEnv) {
    res.status(401).json({error: 'Invalid passcode. Please try again.'});
    return;
  }

  const expiresAt = Date.now() + 1000 * 60 * 60 * 12; // 12 hours
  const token = signToken(expiresAt);
  res.json({token, expiresAt});
});

app.get('/api/admin/verify', requireAdmin, (_req, res) => {
  res.json({authenticated: true});
});

app.post('/api/admin/change-passcode', requireAdmin, (req, res) => {
  const body = req.body as Record<string, unknown>;
  const newPasscode = cleanString(body['newPasscode'], 80);
  if (newPasscode.length < 6) {
    res.status(400).json({error: 'Passcode must be at least 6 characters.'});
    return;
  }
  const db = loadDatabase();
  db.adminPasscodeHash = hashPasscode(newPasscode);
  saveDatabase(db);
  res.json({success: true});
});

app.post('/api/admin/upload', requireAdmin, (req, res) => {
  const body = req.body as Record<string, unknown>;
  const mimeType = cleanString(body['mimeType'], 40);
  const base64Data = typeof body['base64Data'] === 'string' ? body['base64Data'] : '';

  const extMap: Record<string, string> = {
    'image/jpeg': 'jpg',
    'image/jpg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
  };
  const ext = extMap[mimeType];
  if (!ext || !base64Data) {
    res.status(400).json({error: 'Please upload a valid JPG, PNG, or WebP image.'});
    return;
  }

  const cleanedBase64 = base64Data.replace(/^data:image\/[a-zA-Z0-9+]+;base64,/, '');
  const buffer = Buffer.from(cleanedBase64, 'base64');
  if (buffer.length === 0 || buffer.length > 10 * 1024 * 1024) {
    res.status(400).json({error: 'Image size must be under 10 MB.'});
    return;
  }

  const fileName = `ubj_${Date.now()}_${randomBytes(4).toString('hex')}.${ext}`;
  writeFileSync(join(uploadsDir, fileName), buffer);
  res.status(201).json({url: `/uploads/${fileName}`});
});

app.post('/api/admin/products', requireAdmin, (req, res) => {
  const body = req.body as Record<string, unknown>;
  const name = cleanString(body['name'], 140);
  const categorySlug = cleanString(body['categorySlug'], 80);
  const description = cleanString(body['description'], 2000);
  const metalType = cleanString(body['metalType'], 60) || 'Gold';

  if (!name || !categorySlug) {
    res.status(400).json({error: 'Product name and category are required.'});
    return;
  }

  const images = Array.isArray(body['images'])
    ? body['images']
        .filter((img): img is string => typeof img === 'string' && img.trim().length > 0)
        .slice(0, 12)
    : [];

  const secondaryCategories = Array.isArray(body['secondaryCategories'])
    ? body['secondaryCategories']
        .filter((c): c is string => typeof c === 'string' && c.trim().length > 0)
        .slice(0, 11)
    : [];

  const now = new Date().toISOString();
  const product: JewelleryProduct = {
    id: `prod-${Date.now()}-${randomBytes(3).toString('hex')}`,
    name,
    categorySlug,
    secondaryCategories,
    description,
    metalType,
    weight: cleanString(body['weight'], 60),
    purity: cleanString(body['purity'], 60),
    price: cleanString(body['price'], 60),
    available: body['available'] !== false,
    isFeatured: body['isFeatured'] === true,
    isBestSeller: body['isBestSeller'] === true,
    images,
    createdAt: now,
    updatedAt: now,
  };

  const db = loadDatabase();
  db.products.unshift(product);
  saveDatabase(db);
  res.status(201).json(product);
});

app.put('/api/admin/products/:id', requireAdmin, (req, res) => {
  const id = req.params['id'];
  const body = req.body as Record<string, unknown>;
  const db = loadDatabase();
  const idx = db.products.findIndex((p) => p.id === id);
  if (idx === -1) {
    res.status(404).json({error: 'Product not found.'});
    return;
  }
  const existing = db.products[idx];
  const updated: JewelleryProduct = {
    ...existing,
    name: cleanString(body['name'], 140) || existing.name,
    categorySlug: cleanString(body['categorySlug'], 80) || existing.categorySlug,
    secondaryCategories: Array.isArray(body['secondaryCategories'])
      ? body['secondaryCategories'].filter((c): c is string => typeof c === 'string').slice(0, 11)
      : existing.secondaryCategories,
    description:
      typeof body['description'] === 'string'
        ? cleanString(body['description'], 2000)
        : existing.description,
    metalType: cleanString(body['metalType'], 60) || existing.metalType,
    weight:
      typeof body['weight'] === 'string'
        ? cleanString(body['weight'], 60)
        : existing.weight,
    purity:
      typeof body['purity'] === 'string'
        ? cleanString(body['purity'], 60)
        : existing.purity,
    price:
      typeof body['price'] === 'string'
        ? cleanString(body['price'], 60)
        : existing.price,
    available:
      typeof body['available'] === 'boolean' ? body['available'] : existing.available,
    isFeatured:
      typeof body['isFeatured'] === 'boolean' ? body['isFeatured'] : existing.isFeatured,
    isBestSeller:
      typeof body['isBestSeller'] === 'boolean' ? body['isBestSeller'] : existing.isBestSeller,
    images: Array.isArray(body['images'])
      ? body['images']
          .filter((img): img is string => typeof img === 'string' && img.trim().length > 0)
          .slice(0, 12)
      : existing.images,
    updatedAt: new Date().toISOString(),
  };
  db.products[idx] = updated;
  saveDatabase(db);
  res.json(updated);
});

app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
  const id = req.params['id'];
  const db = loadDatabase();
  db.products = db.products.filter((p) => p.id !== id);
  saveDatabase(db);
  res.json({success: true});
});

app.post('/api/admin/banners', requireAdmin, (req, res) => {
  const body = req.body as Record<string, unknown>;
  const imageUrl = cleanString(body['imageUrl'], 500);
  const title = cleanString(body['title'], 140);
  if (!imageUrl || !title) {
    res.status(400).json({error: 'Banner title and image are required.'});
    return;
  }
  const db = loadDatabase();
  const banner: HomepageBanner = {
    id: `banner-${Date.now()}-${randomBytes(3).toString('hex')}`,
    title,
    subtitle: cleanString(body['subtitle'], 350),
    ctaLabel: cleanString(body['ctaLabel'], 50) || 'Explore Collection',
    ctaLink: cleanString(body['ctaLink'], 120) || '/collections',
    imageUrl,
    active: body['active'] !== false,
    createdAt: new Date().toISOString(),
  };
  db.banners.unshift(banner);
  saveDatabase(db);
  res.status(201).json(banner);
});

app.put('/api/admin/banners/:id', requireAdmin, (req, res) => {
  const id = req.params['id'];
  const body = req.body as Record<string, unknown>;
  const db = loadDatabase();
  const idx = db.banners.findIndex((b) => b.id === id);
  if (idx === -1) {
    res.status(404).json({error: 'Banner not found.'});
    return;
  }
  const existing = db.banners[idx];
  db.banners[idx] = {
    ...existing,
    title: cleanString(body['title'], 140) || existing.title,
    subtitle:
      typeof body['subtitle'] === 'string'
        ? cleanString(body['subtitle'], 350)
        : existing.subtitle,
    ctaLabel: cleanString(body['ctaLabel'], 50) || existing.ctaLabel,
    ctaLink: cleanString(body['ctaLink'], 120) || existing.ctaLink,
    imageUrl: cleanString(body['imageUrl'], 500) || existing.imageUrl,
    active: typeof body['active'] === 'boolean' ? body['active'] : existing.active,
  };
  saveDatabase(db);
  res.json(db.banners[idx]);
});

app.delete('/api/admin/banners/:id', requireAdmin, (req, res) => {
  const id = req.params['id'];
  const db = loadDatabase();
  db.banners = db.banners.filter((b) => b.id !== id);
  saveDatabase(db);
  res.json({success: true});
});

app.post('/api/admin/gallery', requireAdmin, (req, res) => {
  const body = req.body as Record<string, unknown>;
  const imageUrl = cleanString(body['imageUrl'], 500);
  if (!imageUrl) {
    res.status(400).json({error: 'Gallery image is required.'});
    return;
  }
  const db = loadDatabase();
  const item: GalleryItem = {
    id: `gal-${Date.now()}-${randomBytes(3).toString('hex')}`,
    imageUrl,
    caption: cleanString(body['caption'], 200) || 'Uttambhagya Jewellers Showcase',
    tag: cleanString(body['tag'], 40) || 'Showroom',
    createdAt: new Date().toISOString(),
  };
  db.gallery.unshift(item);
  saveDatabase(db);
  res.status(201).json(item);
});

app.delete('/api/admin/gallery/:id', requireAdmin, (req, res) => {
  const id = req.params['id'];
  const db = loadDatabase();
  db.gallery = db.gallery.filter((g) => g.id !== id);
  saveDatabase(db);
  res.json({success: true});
});

app.post('/api/admin/testimonials', requireAdmin, (req, res) => {
  const body = req.body as Record<string, unknown>;
  const customerName = cleanString(body['customerName'], 100);
  const quote = cleanString(body['quote'], 500);
  if (!customerName || !quote) {
    res.status(400).json({error: 'Customer name and testimonial quote are required.'});
    return;
  }
  const db = loadDatabase();
  const item: CustomerTestimonial = {
    id: `test-${Date.now()}-${randomBytes(3).toString('hex')}`,
    customerName,
    location: cleanString(body['location'], 100) || 'Manchar, Pune',
    occasion: cleanString(body['occasion'], 100) || 'Showroom Visit',
    quote,
    createdAt: new Date().toISOString(),
  };
  db.testimonials.unshift(item);
  saveDatabase(db);
  res.status(201).json(item);
});

app.delete('/api/admin/testimonials/:id', requireAdmin, (req, res) => {
  const id = req.params['id'];
  const db = loadDatabase();
  db.testimonials = db.testimonials.filter((t) => t.id !== id);
  saveDatabase(db);
  res.json({success: true});
});

app.put('/api/admin/store-info', requireAdmin, (req, res) => {
  const body = req.body as Partial<StoreInfo>;
  const db = loadDatabase();
  const prev = db.storeInfo;
  db.storeInfo = {
    brandName: cleanString(body.brandName, 120) || prev.brandName,
    marathiName: cleanString(body.marathiName, 120) || prev.marathiName,
    proprietorLine: cleanString(body.proprietorLine, 160) || prev.proprietorLine,
    tagline: cleanString(body.tagline, 180) || prev.tagline,
    announcementText:
      typeof body.announcementText === 'string'
        ? cleanString(body.announcementText, 240)
        : prev.announcementText,
    addressLine1: cleanString(body.addressLine1, 200) || prev.addressLine1,
    addressLine2: cleanString(body.addressLine2, 200) || prev.addressLine2,
    marathiAddress: cleanString(body.marathiAddress, 240) || prev.marathiAddress,
    phones: Array.isArray(body.phones)
      ? body.phones.filter((p): p is string => typeof p === 'string' && p.trim().length > 0).slice(0, 4)
      : prev.phones,
    whatsappNumber: cleanString(body.whatsappNumber, 30) || prev.whatsappNumber,
    email: cleanString(body.email, 120) || prev.email,
    instagramHandle: cleanString(body.instagramHandle, 80) || prev.instagramHandle,
    instagramUrl: cleanString(body.instagramUrl, 250) || prev.instagramUrl,
    businessHours: cleanString(body.businessHours, 200) || prev.businessHours,
    mapLat: typeof body.mapLat === 'number' && Number.isFinite(body.mapLat) ? body.mapLat : prev.mapLat,
    mapLng: typeof body.mapLng === 'number' && Number.isFinite(body.mapLng) ? body.mapLng : prev.mapLng,
    storefrontImage: cleanString(body.storefrontImage, 500) || prev.storefrontImage,
    bannerImage: cleanString(body.bannerImage, 500) || prev.bannerImage,
    flyerImage: cleanString(body.flyerImage, 500) || prev.flyerImage,
    about: {
      shopHistory: cleanString(body.about?.shopHistory, 1200) || prev.about.shopHistory,
      founderIntro: cleanString(body.about?.founderIntro, 1200) || prev.about.founderIntro,
      brandPhilosophy: cleanString(body.about?.brandPhilosophy, 1200) || prev.about.brandPhilosophy,
      craftsmanship: cleanString(body.about?.craftsmanship, 1200) || prev.about.craftsmanship,
      customerRelationships:
        cleanString(body.about?.customerRelationships, 1200) || prev.about.customerRelationships,
    },
  };
  saveDatabase(db);
  res.json(db.storeInfo);
});

app.get('/api/admin/enquiries', requireAdmin, (_req, res) => {
  const db = loadDatabase();
  res.json(db.enquiries);
});

app.patch('/api/admin/enquiries/:id', requireAdmin, (req, res) => {
  const id = req.params['id'];
  const body = req.body as Record<string, unknown>;
  const status = body['status'];
  if (status !== 'new' && status !== 'contacted' && status !== 'resolved') {
    res.status(400).json({error: 'Invalid enquiry status.'});
    return;
  }
  const db = loadDatabase();
  const idx = db.enquiries.findIndex((e) => e.id === id);
  if (idx === -1) {
    res.status(404).json({error: 'Enquiry not found.'});
    return;
  }
  db.enquiries[idx].status = status;
  saveDatabase(db);
  res.json(db.enquiries[idx]);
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

