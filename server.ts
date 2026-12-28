import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createServer as createViteServer } from 'vite';

type ProductCategory =
  | 'Traditional Clothing'
  | 'Jewellery'
  | 'Wedding Gifting'
  | 'British Heritage';
type MarketRegion = 'India' | 'United Kingdom';
type ProductType = 'wearable' | 'jewellery' | 'non-food-packaging' | 'decor';
type EnquiryStatus = 'New' | 'In Review' | 'Quoted' | 'Fulfilled' | 'Archived';

interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  market: MarketRegion;
  productType: ProductType;
  origin: string;
  materials: string;
  description: string;
  careNote: string;
  imageUrl: string;
  priceINR: number;
  priceGBP: number;
  stock: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

interface EnquiryItem {
  productId: string;
  name: string;
  quantity: number;
  priceINR: number;
  priceGBP: number;
  market: MarketRegion;
  productType: ProductType;
}

interface OrderEnquiry {
  id: string;
  customerName: string;
  email: string;
  destinationCountry: string;
  address: string;
  items: EnquiryItem[];
  note: string;
  consentAccepted: boolean;
  estimatedTotalINR: number;
  estimatedTotalGBP: number;
  status: EnquiryStatus;
  adminNote?: string;
  createdAt: string;
  updatedAt: string;
}

interface AdminCredentialStore {
  salt: string;
  hash: string;
  createdAt: string;
}

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const ROOT_DIR = path.resolve(process.cwd());
const DATA_DIR = path.resolve(ROOT_DIR, 'data');

const VALID_CATEGORIES = new Set<ProductCategory>([
  'Traditional Clothing',
  'Jewellery',
  'Wedding Gifting',
  'British Heritage',
]);
const VALID_MARKETS = new Set<MarketRegion>(['India', 'United Kingdom']);
const VALID_PRODUCT_TYPES = new Set<ProductType>([
  'wearable',
  'jewellery',
  'non-food-packaging',
  'decor',
]);
const VALID_STATUSES = new Set<EnquiryStatus>([
  'New',
  'In Review',
  'Quoted',
  'Fulfilled',
  'Archived',
]);

function resolveDataFile(filename: string): string {
  const safeName = path.basename(filename);
  const resolved = path.resolve(DATA_DIR, safeName);
  if (!resolved.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid storage path');
  }
  return resolved;
}

const PRODUCTS_FILE = resolveDataFile('products.json');
const ENQUIRIES_FILE = resolveDataFile('enquiries.json');
const ADMIN_FILE = resolveDataFile('admin.json');

const SEED_PRODUCTS: Product[] = [
  {
    id: 'cbg-in-001',
    name: 'Banarasi-Style Woven Silk Saree',
    category: 'Traditional Clothing',
    market: 'India',
    productType: 'wearable',
    origin: 'Dispatched from Varanasi, Uttar Pradesh, India',
    materials: 'Silk blend weave with metallic zari-style border (blouse piece included)',
    description:
      'A deep crimson ceremonial saree finished with an intricate antique-gold inspired border. Selected for weddings, receptions, and formal family occasions in India and the United Kingdom.',
    careNote: 'Dry clean only. Store folded in unbleached muslin away from direct sunlight.',
    imageUrl: '/src/assets/images/cbg_silk_saree_1798440096479.jpg',
    priceINR: 14500,
    priceGBP: 145,
    stock: 8,
    active: true,
    createdAt: '2026-12-20T09:00:00.000Z',
    updatedAt: '2026-12-20T09:00:00.000Z',
  },
  {
    id: 'cbg-in-002',
    name: 'Kundan & Pearl Choker Set',
    category: 'Jewellery',
    market: 'India',
    productType: 'jewellery',
    origin: 'Dispatched from Jaipur, Rajasthan, India',
    materials: 'Gold-toned alloy setting, glass kundan stones, freshwater-style cultured pearls',
    description:
      'An articulated ceremonial choker paired with matching drop earrings and an adjustable braided silk tie cord. Presented inside a cushioned travel keepsake pouch.',
    careNote: 'Avoid perfume, hairspray, and moisture. Wipe gently with a soft dry cloth after wear.',
    imageUrl: '/src/assets/images/cbg_kundan_set_1798440095569.jpg',
    priceINR: 9200,
    priceGBP: 92,
    stock: 5,
    active: true,
    createdAt: '2026-12-20T09:15:00.000Z',
    updatedAt: '2026-12-20T09:15:00.000Z',
  },
  {
    id: 'cbg-in-003',
    name: 'Royal Arch Decorative Laddoo Box (Set of 12)',
    category: 'Wedding Gifting',
    market: 'India',
    productType: 'non-food-packaging',
    origin: 'Dispatched from New Delhi, India',
    materials: 'Rigid linen-textured board, gold foil geometric motif, satin ribbon tie',
    description:
      'Empty, non-food decorative wedding gifting boxes featuring a three-compartment removable insert. Designed for locally sourced sweets, keepsakes, or dry favours. Note: edible sweets are NOT included.',
    careNote: 'Non-food packaging only. Wipe exterior lightly with a dry cloth; keep away from moisture.',
    imageUrl: '/src/assets/images/cbg_laddoo_packaging_1798440097103.jpg',
    priceINR: 1850,
    priceGBP: 19,
    stock: 40,
    active: true,
    createdAt: '2026-12-20T09:30:00.000Z',
    updatedAt: '2026-12-20T09:30:00.000Z',
  },
  {
    id: 'cbg-in-004',
    name: 'Brass Diya & Keepsake Wedding Hamper',
    category: 'Wedding Gifting',
    market: 'India',
    productType: 'decor',
    origin: 'Dispatched from Jaipur & Moradabad, India',
    materials: 'Solid brushed brass oil lamps, woven cotton textile wrap, stained timber box',
    description:
      'A linen-lined timber presentation box pairing two traditional brass oil lamps with a bordered ivory cotton wrap. Suitable for wedding welcome gifts, Diwali gifting, and housewarmings.',
    careNote: 'Place lit lamps on a heat-resistant surface away from fabrics and drafts. Polish brass periodically.',
    imageUrl: '/src/assets/images/cbg_brass_hamper_1798440095823.jpg',
    priceINR: 4600,
    priceGBP: 46,
    stock: 14,
    active: true,
    createdAt: '2026-12-20T09:45:00.000Z',
    updatedAt: '2026-12-20T09:45:00.000Z',
  },
  {
    id: 'cbg-uk-001',
    name: 'Heritage Herringbone Wool Waistcoat',
    category: 'Traditional Clothing',
    market: 'United Kingdom',
    productType: 'wearable',
    origin: 'Dispatched from Yorkshire, United Kingdom',
    materials: '100% British wool herringbone outer, satin back lining, antique-brass buttons',
    description:
      'A structured five-button occasion waistcoat tailored in classic charcoal herringbone with a silk-blend pocket square. Well suited for formal receptions, winter gatherings, and cross-cultural ceremonies.',
    careNote: 'Specialist dry clean only. Brush lightly with a garment brush between wears.',
    imageUrl: '/src/assets/images/cbg_uk_waistcoat_1798440097918.jpg',
    priceINR: 12800,
    priceGBP: 128,
    stock: 6,
    active: true,
    createdAt: '2026-12-20T10:00:00.000Z',
    updatedAt: '2026-12-20T10:00:00.000Z',
  },
  {
    id: 'cbg-uk-002',
    name: 'Scottish Cashmere & Lambswool Occasion Wrap',
    category: 'British Heritage',
    market: 'United Kingdom',
    productType: 'wearable',
    origin: 'Dispatched from Scottish Borders, United Kingdom',
    materials: 'Cashmere and fine lambswool blend, sand rigid gift box with cotton twill tape',
    description:
      'A generous herringbone occasion wrap woven in muted taupe, antique gold, and charcoal tones. Presented inside a structured neutral keepsake box for effortless gifting between the UK and India.',
    careNote: 'Hand wash cool with wool detergent or dry clean. Dry flat away from direct heat.',
    imageUrl: '/src/assets/images/cbg_uk_cashmere_wrap_1798440098258.jpg',
    priceINR: 16500,
    priceGBP: 165,
    stock: 10,
    active: true,
    createdAt: '2026-12-20T10:15:00.000Z',
    updatedAt: '2026-12-20T10:15:00.000Z',
  },
];

const SEED_ENQUIRIES: OrderEnquiry[] = [
  {
    id: 'CBG-2026-1001',
    customerName: 'Ananya Sharma',
    email: 'ananya.example@culturalbridge.demo',
    destinationCountry: 'United Kingdom',
    address: '14 Kensington Church Street, London W8 4EP, UK',
    items: [
      {
        productId: 'cbg-in-003',
        name: 'Royal Arch Decorative Laddoo Box (Set of 12)',
        quantity: 2,
        priceINR: 1850,
        priceGBP: 19,
        market: 'India',
        productType: 'non-food-packaging',
      },
      {
        productId: 'cbg-in-004',
        name: 'Brass Diya & Keepsake Wedding Hamper',
        quantity: 1,
        priceINR: 4600,
        priceGBP: 46,
        market: 'India',
        productType: 'decor',
      },
    ],
    note: 'Sample enquiry for June family wedding reception. Please confirm indicative UK courier timing.',
    consentAccepted: true,
    estimatedTotalINR: 8300,
    estimatedTotalGBP: 84,
    status: 'New',
    adminNote: 'Sample record seeded for prototype testing.',
    createdAt: '2026-12-26T14:22:00.000Z',
    updatedAt: '2026-12-26T14:22:00.000Z',
  },
];

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readJsonFile<T>(filePath: string, fallback: T): T {
  try {
    if (!fs.existsSync(filePath)) {
      return fallback;
    }
    const raw = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJsonAtomic(filePath: string, data: unknown): void {
  ensureDataDir();
  const tempPath = `${filePath}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tempPath, filePath);
}

function initializeStore(): void {
  ensureDataDir();
  if (!fs.existsSync(PRODUCTS_FILE)) {
    writeJsonAtomic(PRODUCTS_FILE, SEED_PRODUCTS);
  }
  if (!fs.existsSync(ENQUIRIES_FILE)) {
    writeJsonAtomic(ENQUIRIES_FILE, SEED_ENQUIRIES);
  }
}

function getProducts(): Product[] {
  return readJsonFile<Product[]>(PRODUCTS_FILE, SEED_PRODUCTS);
}

function saveProducts(products: Product[]): void {
  writeJsonAtomic(PRODUCTS_FILE, products);
}

function getEnquiries(): OrderEnquiry[] {
  return readJsonFile<OrderEnquiry[]>(ENQUIRIES_FILE, []);
}

function saveEnquiries(enquiries: OrderEnquiry[]): void {
  writeJsonAtomic(ENQUIRIES_FILE, enquiries);
}

function getEnvPasscode(): string {
  return (process.env.ADMIN_PASSCODE || '').trim();
}

function getSavedAdminCredential(): AdminCredentialStore | null {
  try {
    if (!fs.existsSync(ADMIN_FILE)) return null;
    const raw = JSON.parse(fs.readFileSync(ADMIN_FILE, 'utf-8')) as Partial<AdminCredentialStore>;
    if (typeof raw.salt === 'string' && typeof raw.hash === 'string' && raw.salt && raw.hash) {
      return {
        salt: raw.salt,
        hash: raw.hash,
        createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : new Date().toISOString(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

function isAdminConfigured(): boolean {
  return getEnvPasscode().length > 0 || getSavedAdminCredential() !== null;
}

function hashPasswordScrypt(password: string, saltHex?: string): { salt: string; hash: string } {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash: derived };
}

function safeEqualStrings(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function verifyAdminPassword(candidate: string): boolean {
  const envPass = getEnvPasscode();
  if (envPass.length > 0) {
    return safeEqualStrings(candidate, envPass);
  }
  const saved = getSavedAdminCredential();
  if (!saved) return false;
  const computed = hashPasswordScrypt(candidate, saved.salt).hash;
  return safeEqualStrings(computed, saved.hash);
}

// In-memory Bearer session store (never stored in browser localStorage)
const SESSION_TTL_MS = 1000 * 60 * 60 * 24;
const sessions = new Map<string, { expiresAt: number }>();

function createSession(): string {
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, { expiresAt: Date.now() + SESSION_TTL_MS });
  return token;
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  return token.length > 0 ? token : null;
}

function isValidSession(token: string | null): boolean {
  if (!token) return false;
  const record = sessions.get(token);
  if (!record) return false;
  if (Date.now() > record.expiresAt) {
    sessions.delete(token);
    return false;
  }
  return true;
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!isValidSession(token)) {
    res.status(401).json({ error: 'Authentication required to access admin resources.' });
    return;
  }
  next();
}

// Simple in-memory rate limiter
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function createRateLimiter(maxRequests: number, windowMs: number) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const key = `${req.path}:${ip}`;
    const now = Date.now();
    const bucket = rateBuckets.get(key);
    if (!bucket || now > bucket.resetAt) {
      rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
      next();
      return;
    }
    bucket.count += 1;
    if (bucket.count > maxRequests) {
      res.status(429).json({ error: 'Too many requests. Please wait a moment and try again.' });
      return;
    }
    next();
  };
}

function isSafeImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/src/') || trimmed.startsWith('/assets/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function csvCell(value: string | number | boolean): string {
  let text = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(text)) {
    text = `'${text}`;
  }
  return `"${text.replace(/"/g, '""')}"`;
}

function generateReferenceId(existing: OrderEnquiry[]): string {
  const year = new Date().getFullYear();
  let highest = 1000;
  for (const enq of existing) {
    const match = /^CBG-\d{4}-(\d+)$/.exec(enq.id);
    if (match) {
      const n = Number(match[1]);
      if (Number.isFinite(n) && n > highest) highest = n;
    }
  }
  return `CBG-${year}-${highest + 1}`;
}

async function startServer(): Promise<void> {
  initializeStore();

  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '256kb' }));

  // Basic security headers (no X-Frame-Options so AI Studio iframe works seamlessly)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Public Catalogue API
  app.get('/api/products', (req, res) => {
    const category = sanitizeText(req.query.category, 60);
    const market = sanitizeText(req.query.market, 40);
    const query = sanitizeText(req.query.q, 120).toLowerCase();

    let list = getProducts().filter((p) => p.active);

    if (category && category !== 'All') {
      list = list.filter((p) => p.category === category);
    }
    if (market && market !== 'All') {
      list = list.filter((p) => p.market === market);
    }
    if (query) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(query) ||
          p.description.toLowerCase().includes(query) ||
          p.category.toLowerCase().includes(query) ||
          p.origin.toLowerCase().includes(query),
      );
    }

    res.json({ products: list });
  });

  app.get('/api/products/:id', (req, res) => {
    const id = sanitizeText(req.params.id, 64);
    const product = getProducts().find((p) => p.id === id && p.active);
    if (!product) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    res.json({ product });
  });

  // Public Order Enquiry API (FR-04, FR-08)
  app.post('/api/enquiries', createRateLimiter(20, 60_000), (req, res) => {
    const body = req.body as Record<string, unknown> | null;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Invalid request payload.' });
      return;
    }

    const customerName = sanitizeText(body.customerName, 120);
    const email = sanitizeText(body.email, 160);
    const destinationCountry = sanitizeText(body.destinationCountry, 80);
    const address = sanitizeText(body.address, 400);
    const note = sanitizeText(body.note, 800);
    const consentAccepted = body.consentAccepted === true;
    const rawItems = Array.isArray(body.items) ? body.items : [];

    const errors: string[] = [];
    if (customerName.length < 2) errors.push('Please enter your full name.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.push('Please enter a valid email address.');
    }
    if (destinationCountry.length < 2) {
      errors.push('Please select a destination country.');
    }
    if (address.length < 8) {
      errors.push('Please enter a complete delivery address.');
    }
    if (!consentAccepted) {
      errors.push('Please confirm that you understand this is an enquiry and no payment is taken.');
    }
    if (rawItems.length === 0) {
      errors.push('Your shopping bag must contain at least one item.');
    }

    const activeProducts = new Map(
      getProducts()
        .filter((p) => p.active)
        .map((p) => [p.id, p]),
    );

    const validatedItems: EnquiryItem[] = [];
    let estimatedTotalINR = 0;
    let estimatedTotalGBP = 0;

    for (const entry of rawItems) {
      if (!entry || typeof entry !== 'object') {
        errors.push('One or more items in your request are invalid.');
        break;
      }
      const record = entry as Record<string, unknown>;
      const productId = sanitizeText(record.productId, 64);
      const quantity = Number(record.quantity);
      const product = activeProducts.get(productId);
      if (!product) {
        errors.push(`Invalid or unavailable product ID: ${productId || 'unknown'}.`);
        continue;
      }
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
        errors.push(`Quantity for "${product.name}" must be between 1 and 99.`);
        continue;
      }
      validatedItems.push({
        productId: product.id,
        name: product.name,
        quantity,
        priceINR: product.priceINR,
        priceGBP: product.priceGBP,
        market: product.market,
        productType: product.productType,
      });
      estimatedTotalINR += product.priceINR * quantity;
      estimatedTotalGBP += product.priceGBP * quantity;
    }

    if (errors.length > 0 || validatedItems.length === 0) {
      res.status(400).json({ error: errors[0] || 'Please check your enquiry details.', errors });
      return;
    }

    const existing = getEnquiries();
    const now = new Date().toISOString();
    const referenceId = generateReferenceId(existing);

    const newEnquiry: OrderEnquiry = {
      id: referenceId,
      customerName,
      email,
      destinationCountry,
      address,
      items: validatedItems,
      note,
      consentAccepted,
      estimatedTotalINR,
      estimatedTotalGBP,
      status: 'New',
      createdAt: now,
      updatedAt: now,
    };

    existing.unshift(newEnquiry);
    saveEnquiries(existing);

    res.status(201).json({ referenceId, enquiry: newEnquiry });
  });

  // Admin Session & Auth Routes
  app.get('/api/admin/session', (req, res) => {
    const token = extractBearerToken(req);
    res.json({
      authenticated: isValidSession(token),
      configured: isAdminConfigured(),
      usingEnvPasscode: getEnvPasscode().length > 0,
    });
  });

  app.post('/api/admin/setup', createRateLimiter(10, 60_000), (req, res) => {
    if (isAdminConfigured()) {
      res.status(409).json({ error: 'Admin access is already configured. Please sign in.' });
      return;
    }
    const password = sanitizeText((req.body as Record<string, unknown>)?.password, 128);
    if (password.length < 8) {
      res.status(400).json({ error: 'Password must be at least 8 characters long.' });
      return;
    }
    const { salt, hash } = hashPasswordScrypt(password);
    writeJsonAtomic(ADMIN_FILE, {
      salt,
      hash,
      createdAt: new Date().toISOString(),
    } satisfies AdminCredentialStore);

    const token = createSession();
    res.status(201).json({ token, authenticated: true });
  });

  app.post('/api/admin/login', createRateLimiter(15, 60_000), (req, res) => {
    if (!isAdminConfigured()) {
      res.status(400).json({ error: 'No admin password is set yet. Complete initial setup first.' });
      return;
    }
    const password = sanitizeText((req.body as Record<string, unknown>)?.password, 128);
    if (!password || !verifyAdminPassword(password)) {
      res.status(401).json({ error: 'Incorrect password. Please try again.' });
      return;
    }
    const token = createSession();
    res.json({ token, authenticated: true });
  });

  app.post('/api/admin/logout', (req, res) => {
    const token = extractBearerToken(req);
    if (token) sessions.delete(token);
    res.json({ authenticated: false });
  });

  // Protected Admin Routes
  app.get('/api/admin/summary', requireAdmin, (_req, res) => {
    const products = getProducts();
    const enquiries = getEnquiries();
    const openEnquiries = enquiries.filter(
      (e) => e.status === 'New' || e.status === 'In Review' || e.status === 'Quoted',
    );
    res.json({
      summary: {
        activeProducts: products.filter((p) => p.active).length,
        totalProducts: products.length,
        lowStockProducts: products.filter((p) => p.active && p.stock <= 6).length,
        openEnquiries: openEnquiries.length,
        totalEnquiries: enquiries.length,
        indicativePipelineINR: openEnquiries.reduce((sum, e) => sum + e.estimatedTotalINR, 0),
        indicativePipelineGBP: openEnquiries.reduce((sum, e) => sum + e.estimatedTotalGBP, 0),
      },
    });
  });

  app.get('/api/admin/products', requireAdmin, (_req, res) => {
    res.json({ products: getProducts() });
  });

  app.post('/api/admin/products', requireAdmin, (req, res) => {
    const body = req.body as Record<string, unknown> | null;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Invalid product payload.' });
      return;
    }

    const name = sanitizeText(body.name, 140);
    const category = sanitizeText(body.category, 60) as ProductCategory;
    const market = sanitizeText(body.market, 40) as MarketRegion;
    const productType = sanitizeText(body.productType || 'wearable', 40) as ProductType;
    const origin = sanitizeText(body.origin, 160);
    const materials = sanitizeText(body.materials, 240);
    const description = sanitizeText(body.description, 1200);
    const careNote = sanitizeText(body.careNote, 400);
    const imageUrl = sanitizeText(body.imageUrl, 500);
    const priceINR = Number(body.priceINR);
    const priceGBP = Number(body.priceGBP);
    const stock = Number(body.stock);
    const active = body.active !== false;

    if (name.length < 2) {
      res.status(400).json({ error: 'Product name is required.' });
      return;
    }
    if (!VALID_CATEGORIES.has(category)) {
      res.status(400).json({ error: 'Please choose a valid category.' });
      return;
    }
    if (!VALID_MARKETS.has(market)) {
      res.status(400).json({ error: 'Please choose India or United Kingdom as the market.' });
      return;
    }
    if (!VALID_PRODUCT_TYPES.has(productType)) {
      res.status(400).json({ error: 'Please choose a valid product type.' });
      return;
    }
    if (!Number.isFinite(priceINR) || priceINR < 0 || !Number.isFinite(priceGBP) || priceGBP < 0) {
      res.status(400).json({ error: 'INR and GBP prices must be non-negative numbers.' });
      return;
    }
    if (!Number.isInteger(stock) || stock < 0) {
      res.status(400).json({ error: 'Stock must be a non-negative whole number.' });
      return;
    }
    if (description.length < 10) {
      res.status(400).json({ error: 'Please add a short product description.' });
      return;
    }
    if (imageUrl && !isSafeImageUrl(imageUrl)) {
      res.status(400).json({ error: 'Image URL must use http(s) or a valid local asset path.' });
      return;
    }

    const products = getProducts();
    const now = new Date().toISOString();
    const prefix = market === 'India' ? 'cbg-in' : 'cbg-uk';
    const id = `${prefix}-${crypto.randomBytes(3).toString('hex')}`;

    const created: Product = {
      id,
      name,
      category,
      market,
      productType,
      origin: origin || `Dispatched from ${market}`,
      materials: materials || 'Details to be confirmed by seller',
      description,
      careNote: careNote || 'Refer to seller label upon delivery.',
      imageUrl: imageUrl || '/src/assets/images/cbg_laddoo_packaging_1798440097103.jpg',
      priceINR: Math.round(priceINR),
      priceGBP: Math.round(priceGBP),
      stock,
      active,
      createdAt: now,
      updatedAt: now,
    };

    products.unshift(created);
    saveProducts(products);
    res.status(201).json({ product: created });
  });

  app.patch('/api/admin/products/:id', requireAdmin, (req, res) => {
    const id = sanitizeText(req.params.id, 64);
    const products = getProducts();
    const index = products.findIndex((p) => p.id === id);
    if (index === -1) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }

    const body = (req.body || {}) as Record<string, unknown>;
    const current = products[index];
    const updated: Product = { ...current };

    if (body.name !== undefined) {
      const val = sanitizeText(body.name, 140);
      if (val.length < 2) {
        res.status(400).json({ error: 'Product name must be at least 2 characters.' });
        return;
      }
      updated.name = val;
    }
    if (body.category !== undefined) {
      const val = sanitizeText(body.category, 60) as ProductCategory;
      if (!VALID_CATEGORIES.has(val)) {
        res.status(400).json({ error: 'Invalid category.' });
        return;
      }
      updated.category = val;
    }
    if (body.market !== undefined) {
      const val = sanitizeText(body.market, 40) as MarketRegion;
      if (!VALID_MARKETS.has(val)) {
        res.status(400).json({ error: 'Invalid market.' });
        return;
      }
      updated.market = val;
    }
    if (body.productType !== undefined) {
      const val = sanitizeText(body.productType, 40) as ProductType;
      if (!VALID_PRODUCT_TYPES.has(val)) {
        res.status(400).json({ error: 'Invalid product type.' });
        return;
      }
      updated.productType = val;
    }
    if (body.origin !== undefined) updated.origin = sanitizeText(body.origin, 160);
    if (body.materials !== undefined) updated.materials = sanitizeText(body.materials, 240);
    if (body.description !== undefined) updated.description = sanitizeText(body.description, 1200);
    if (body.careNote !== undefined) updated.careNote = sanitizeText(body.careNote, 400);
    if (body.imageUrl !== undefined) {
      const url = sanitizeText(body.imageUrl, 500);
      if (url && !isSafeImageUrl(url)) {
        res.status(400).json({ error: 'Image URL must use http(s) or a valid local asset path.' });
        return;
      }
      updated.imageUrl = url || current.imageUrl;
    }
    if (body.priceINR !== undefined) {
      const val = Number(body.priceINR);
      if (!Number.isFinite(val) || val < 0) {
        res.status(400).json({ error: 'priceINR must be a non-negative number.' });
        return;
      }
      updated.priceINR = Math.round(val);
    }
    if (body.priceGBP !== undefined) {
      const val = Number(body.priceGBP);
      if (!Number.isFinite(val) || val < 0) {
        res.status(400).json({ error: 'priceGBP must be a non-negative number.' });
        return;
      }
      updated.priceGBP = Math.round(val);
    }
    if (body.stock !== undefined) {
      const val = Number(body.stock);
      if (!Number.isInteger(val) || val < 0) {
        res.status(400).json({ error: 'stock must be a non-negative whole number.' });
        return;
      }
      updated.stock = val;
    }
    if (body.active !== undefined) {
      updated.active = Boolean(body.active);
    }

    updated.updatedAt = new Date().toISOString();
    products[index] = updated;
    saveProducts(products);
    res.json({ product: updated });
  });

  app.get('/api/admin/enquiries', requireAdmin, (_req, res) => {
    const enquiries = getEnquiries().sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt),
    );
    res.json({ enquiries });
  });

  app.patch('/api/admin/enquiries/:id', requireAdmin, (req, res) => {
    const id = sanitizeText(req.params.id, 64);
    const enquiries = getEnquiries();
    const index = enquiries.findIndex((e) => e.id === id);
    if (index === -1) {
      res.status(404).json({ error: 'Enquiry not found.' });
      return;
    }

    const body = (req.body || {}) as Record<string, unknown>;
    if (body.status !== undefined) {
      const status = sanitizeText(body.status, 40) as EnquiryStatus;
      if (!VALID_STATUSES.has(status)) {
        res.status(400).json({ error: 'Invalid enquiry status.' });
        return;
      }
      enquiries[index].status = status;
    }
    if (body.adminNote !== undefined) {
      enquiries[index].adminNote = sanitizeText(body.adminNote, 600);
    }
    enquiries[index].updatedAt = new Date().toISOString();
    saveEnquiries(enquiries);
    res.json({ enquiry: enquiries[index] });
  });

  app.get('/api/admin/enquiries/export', requireAdmin, (_req, res) => {
    const enquiries = getEnquiries();
    const headers = [
      'Reference',
      'Date',
      'Status',
      'Customer Name',
      'Email',
      'Destination Country',
      'Address',
      'Items',
      'Indicative INR',
      'Indicative GBP',
      'Customer Note',
      'Admin Note',
    ];
    const rows = enquiries.map((e) => [
      csvCell(e.id),
      csvCell(e.createdAt),
      csvCell(e.status),
      csvCell(e.customerName),
      csvCell(e.email),
      csvCell(e.destinationCountry),
      csvCell(e.address),
      csvCell(e.items.map((i) => `${i.quantity}x ${i.name}`).join('; ')),
      csvCell(e.estimatedTotalINR),
      csvCell(e.estimatedTotalGBP),
      csvCell(e.note),
      csvCell(e.adminNote || ''),
    ]);
    const csv = [headers.map(csvCell).join(','), ...rows.map((r) => r.join(','))].join('\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="cbg-enquiries.csv"');
    res.send(csv);
  });

  // Return JSON 404 for unknown API paths
  app.all('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Frontend middleware (Vite in dev, static dist in prod)
  if (!IS_PROD) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Cultural Bridge Global server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
