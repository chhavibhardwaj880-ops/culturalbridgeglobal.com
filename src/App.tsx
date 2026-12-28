import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import {
  PRODUCT_CATEGORIES,
  type AppView,
  type BagItem,
  type CurrencyDisplay,
  type OrderEnquiry,
  type Product,
} from './types';
import { formatPricePair } from './utils/format';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { ProductImage } from './components/ProductImage';
import { BagDrawer } from './components/BagDrawer';
import { ProductDetailView } from './components/ProductDetailView';
import {
  EnquiryCheckoutView,
  EnquiryConfirmationView,
} from './components/EnquiryCheckoutView';
import {
  AboutPage,
  ContactPage,
  FaqPage,
  PrivacyReturnsPage,
  ShippingPage,
} from './components/InfoPages';
import { AdminPortal } from './components/AdminPortal';

const BAG_STORAGE_KEY = 'cbg_bag_v1';

interface StoredBagEntry {
  productId: string;
  quantity: number;
}

function readStoredBag(): StoredBagEntry[] {
  try {
    const raw = window.localStorage.getItem(BAG_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry): entry is StoredBagEntry =>
        Boolean(entry) &&
        typeof entry === 'object' &&
        typeof (entry as StoredBagEntry).productId === 'string' &&
        Number.isInteger((entry as StoredBagEntry).quantity) &&
        (entry as StoredBagEntry).quantity > 0,
    );
  } catch {
    return [];
  }
}

export default function App() {
  const [view, setView] = useState<AppView>('home');
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedMarket, setSelectedMarket] = useState<string>('All');
  const [currencyDisplay, setCurrencyDisplay] = useState<CurrencyDisplay>('BOTH');
  const [searchQuery, setSearchQuery] = useState('');

  const [bagEntries, setBagEntries] = useState<StoredBagEntry[]>(() => readStoredBag());
  const [bagOpen, setBagOpen] = useState(false);
  const [confirmedEnquiry, setConfirmedEnquiry] = useState<OrderEnquiry | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((current) => (current === message ? null : current));
    }, 2800);
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoadingProducts(true);
    setLoadError(null);
    try {
      const res = await fetch('/api/products');
      if (!res.ok) throw new Error('Unable to load catalogue.');
      const data = (await res.json()) as { products: Product[] };
      setProducts(data.products);
    } catch {
      setLoadError('Could not load the catalogue right now. Please refresh to try again.');
    } finally {
      setLoadingProducts(false);
    }
  }, []);

  useEffect(() => {
    void fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    try {
      window.localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(bagEntries));
    } catch {
      // Ignore storage quota issues
    }
  }, [bagEntries]);

  const navigate = useCallback((nextView: AppView) => {
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const bagItems: BagItem[] = useMemo(() => {
    const map = new Map(products.map((p) => [p.id, p]));
    return bagEntries
      .map((entry) => {
        const product = map.get(entry.productId);
        return product ? { product, quantity: entry.quantity } : null;
      })
      .filter((item): item is BagItem => item !== null);
  }, [bagEntries, products]);

  const bagCount = useMemo(
    () => bagItems.reduce((sum, item) => sum + item.quantity, 0),
    [bagItems],
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
      if (selectedMarket !== 'All' && p.market !== selectedMarket) return false;
      if (q) {
        return (
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.origin.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [products, selectedCategory, selectedMarket, searchQuery]);

  const handleAddToBag = (product: Product, qty = 1) => {
    setBagEntries((prev) => {
      const idx = prev.findIndex((e) => e.productId === product.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = {
          productId: product.id,
          quantity: Math.min(99, next[idx].quantity + qty),
        };
        return next;
      }
      return [...prev, { productId: product.id, quantity: qty }];
    });
    showToast(`Added "${product.name}" to your bag.`);
  };

  const handleUpdateQty = (productId: string, delta: number) => {
    setBagEntries((prev) =>
      prev
        .map((e) =>
          e.productId === productId ? { ...e, quantity: Math.min(99, e.quantity + delta) } : e,
        )
        .filter((e) => e.quantity > 0),
    );
  };

  const handleRemoveFromBag = (productId: string) => {
    setBagEntries((prev) => prev.filter((e) => e.productId !== productId));
  };

  const handleOpenProduct = (productId: string) => {
    setSelectedProductId(productId);
    navigate('product');
  };

  const handleEnquirySubmitted = (enquiry: OrderEnquiry) => {
    setConfirmedEnquiry(enquiry);
    setBagEntries([]);
    navigate('confirmation');
  };

  const selectedProduct = useMemo(
    () => products.find((p) => p.id === selectedProductId) || null,
    [products, selectedProductId],
  );

  const renderCatalogueSection = (headingLevel: 'h1' | 'h2' = 'h2') => {
    const Heading = headingLevel;
    return (
      <section
        id="catalogue"
        className="max-w-[1200px] mx-auto px-5 md:px-8 py-14 md:py-20"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div className="space-y-2">
            <p className="text-xs tracking-wide text-[#5C5349]">India &times; United Kingdom</p>
            <Heading className="font-display text-3xl md:text-4xl font-medium text-[#29241F]">
              Curated Collection
            </Heading>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Market filter segmented control */}
            <div
              role="group"
              aria-label="Filter by market"
              className="inline-flex items-center p-1 bg-[#EEE7DC] border border-[#E2D9CB] rounded-sm"
            >
              {['All', 'India', 'United Kingdom'].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setSelectedMarket(m)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-sm whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    selectedMarket === m
                      ? 'bg-[#FBF9F5] text-[#29241F]'
                      : 'text-[#5C5349] hover:text-[#29241F]'
                  }`}
                >
                  {m === 'All' ? 'All Markets' : m === 'United Kingdom' ? 'UK' : m}
                </button>
              ))}
            </div>

            {/* Currency display preference */}
            <div
              role="group"
              aria-label="Currency display"
              className="inline-flex items-center p-1 bg-[#EEE7DC] border border-[#E2D9CB] rounded-sm"
            >
              {(
                [
                  { id: 'BOTH', label: 'INR + GBP' },
                  { id: 'INR', label: 'INR' },
                  { id: 'GBP', label: 'GBP' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setCurrencyDisplay(opt.id)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-sm whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    currencyDisplay === opt.id
                      ? 'bg-[#FBF9F5] text-[#29241F]'
                      : 'text-[#5C5349] hover:text-[#29241F]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Category Tabs & Search */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 mb-8 border-b border-[#E2D9CB]">
          <div
            role="group"
            aria-label="Filter by category"
            className="flex flex-wrap items-center gap-2"
          >
            {['All', ...PRODUCT_CATEGORIES].map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-sm whitespace-nowrap shrink-0 cursor-pointer transition-colors border ${
                    active
                      ? 'bg-[#29241F] text-[#FBF9F5] border-[#29241F]'
                      : 'bg-transparent text-[#5C5349] border-[#E2D9CB] hover:text-[#29241F] hover:border-[#9B7545]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-64">
            <Search
              className="w-4 h-4 text-[#5C5349] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products or origin…"
              aria-label="Search products"
              className="w-full h-9 pl-9 pr-3 bg-[#FBF9F5] border border-[#E2D9CB] rounded-sm text-xs text-[#29241F] placeholder:text-[#5C5349]/70 focus:border-[#9B7545]"
            />
          </div>
        </div>

        {loadingProducts ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((n) => (
              <div key={n} className="space-y-3 animate-pulse">
                <div className="aspect-[4/3] bg-[#EEE7DC] rounded-sm" />
                <div className="h-3 w-1/2 bg-[#EEE7DC]" />
                <div className="h-5 w-3/4 bg-[#EEE7DC]" />
                <div className="h-4 w-1/3 bg-[#EEE7DC]" />
              </div>
            ))}
          </div>
        ) : loadError ? (
          <div className="p-10 text-center bg-[#EEE7DC] border border-[#E2D9CB] rounded-sm space-y-4">
            <p className="text-sm text-[#29241F]">{loadError}</p>
            <button
              type="button"
              onClick={() => void fetchProducts()}
              className="px-5 py-2 bg-[#29241F] text-[#FBF9F5] text-xs font-medium rounded-sm cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="p-12 text-center bg-[#EEE7DC]/60 border border-[#E2D9CB] rounded-sm space-y-3">
            <p className="font-display text-xl text-[#29241F]">No matching pieces found</p>
            <p className="text-sm text-[#5C5349]">
              Try adjusting your category, market filter, or search phrase.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setSelectedMarket('All');
                setSearchQuery('');
              }}
              className="mt-2 px-5 py-2 border border-[#29241F] text-xs font-medium text-[#29241F] rounded-sm hover:bg-[#EEE7DC] cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
            {filteredProducts.map((product) => {
              const outOfStock = product.stock <= 0;
              return (
                <article
                  key={product.id}
                  className="group flex flex-col h-full transition-transform duration-200"
                >
                  <button
                    type="button"
                    onClick={() => handleOpenProduct(product.id)}
                    className="block text-left cursor-pointer focus-visible:outline-2"
                  >
                    <ProductImage
                      src={product.imageUrl}
                      alt={product.name}
                      title={product.name}
                      className="aspect-[4/3] w-full rounded-sm border border-[#E2D9CB] mb-4"
                      imgClassName="transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </button>

                  <div className="flex-1 flex flex-col">
                    <p className="text-xs text-[#5C5349] mb-1">
                      {product.category} &middot; {product.market}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleOpenProduct(product.id)}
                      className="text-left cursor-pointer"
                    >
                      <h3 className="font-display text-lg font-medium text-[#29241F] leading-snug mb-1.5 group-hover:text-[#7D5C34] transition-colors">
                        {product.name}
                      </h3>
                    </button>

                    {product.productType === 'non-food-packaging' && (
                      <p className="text-xs text-[#7D5C34] mb-1.5">
                        Non-food decorative packaging only
                      </p>
                    )}

                    <div className="mt-auto pt-2 space-y-3">
                      <div className="flex items-baseline justify-between gap-2 text-sm tabular-nums">
                        <span className="font-medium text-[#29241F]">
                          {formatPricePair(product.priceINR, product.priceGBP, currencyDisplay)}
                        </span>
                        <span className="text-xs text-[#5C5349]">
                          {outOfStock ? 'Out of stock' : `${product.stock} in stock`}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 pt-2 border-t border-[#E2D9CB]/80">
                        <button
                          type="button"
                          disabled={outOfStock}
                          onClick={() => handleAddToBag(product, 1)}
                          className="flex-1 py-2 px-3 bg-[#29241F] text-[#FBF9F5] text-xs font-medium rounded-sm hover:bg-[#3d362e] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                        >
                          {outOfStock ? 'Unavailable' : 'Add to Bag'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenProduct(product.id)}
                          className="py-2 px-3 border border-[#E2D9CB] text-xs font-medium text-[#29241F] rounded-sm hover:bg-[#EEE7DC] cursor-pointer whitespace-nowrap shrink-0 transition-colors"
                        >
                          Details
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF9F5] text-[#29241F]">
      <Header
        activeView={view}
        bagCount={bagCount}
        onNavigate={navigate}
        onOpenBag={() => setBagOpen(true)}
      />

      <main className="flex-1">
        {view === 'home' && (
          <>
            {/* Section 1: Editorial Split Hero */}
            <section className="max-w-[1200px] mx-auto px-5 md:px-8 pt-10 md:pt-14 pb-12 md:pb-16">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
                <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
                  <p className="text-xs tracking-wide text-[#5C5349]">
                    India &times; United Kingdom &middot; Traditions Connected. Cultures Celebrated.
                  </p>
                  <h1 className="font-display text-[clamp(2.35rem,4.4vw,3.75rem)] font-medium text-[#29241F] leading-[1.08] tracking-tight">
                    Heritage craft, thoughtfully shared across borders.
                  </h1>
                  <p className="text-[15px] md:text-base text-[#5C5349] leading-relaxed max-w-lg">
                    Discover traditional clothing, ceremonial jewellery, decorative laddoo
                    packaging, and British heritage wear with transparent INR and GBP pricing and
                    clear origin notes.
                  </p>
                  <div className="flex flex-wrap items-center gap-4 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        const el = document.getElementById('catalogue');
                        if (el) el.scrollIntoView({ behavior: 'smooth' });
                        else navigate('shop');
                      }}
                      className="inline-flex items-center gap-2 px-6 py-3 bg-[#29241F] text-[#FBF9F5] text-sm font-medium rounded-sm hover:bg-[#3d362e] cursor-pointer transition-colors"
                    >
                      <span>Explore Collection</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('shipping')}
                      className="text-sm font-medium text-[#29241F] border-b border-[#9B7545] pb-0.5 hover:text-[#7D5C34] cursor-pointer transition-colors"
                    >
                      Shipping &amp; Customs
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-6 flex flex-col">
                  <ProductImage
                    src="/src/assets/images/cbg_silk_saree_1798440096479.jpg"
                    alt="Crimson and antique gold woven silk saree on warm travertine stone"
                    title="Banarasi-Style Woven Silk Saree"
                    className="w-full h-full min-h-[320px] lg:min-h-[430px] rounded-sm border border-[#E2D9CB]"
                  />
                  <div className="flex items-center justify-between text-xs text-[#5C5349] mt-3">
                    <span>Featured: Banarasi-Style Woven Silk Saree</span>
                    <button
                      type="button"
                      onClick={() => handleOpenProduct('cbg-in-001')}
                      className="text-[#7D5C34] hover:text-[#29241F] underline underline-offset-4 cursor-pointer"
                    >
                      View piece
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* Section 2: Curated Product Catalogue */}
            {renderCatalogueSection('h2')}

            {/* Section 3: Cross-Border Process & Transparency */}
            <section className="bg-[#EEE7DC] border-y border-[#E2D9CB]">
              <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-16 md:py-20 space-y-12">
                <div className="max-w-2xl space-y-2.5">
                  <p className="text-xs tracking-wide text-[#5C5349]">How Order Enquiries Work</p>
                  <h2 className="font-display text-3xl md:text-4xl font-medium text-[#29241F]">
                    Clear steps before any purchase is confirmed.
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-10 pb-12 border-b border-[#D4C8B8]">
                  <div className="space-y-2">
                    <h3 className="font-display text-xl font-medium text-[#29241F]">
                      01. Browse &amp; Select
                    </h3>
                    <p className="text-sm text-[#5C5349] leading-relaxed">
                      Filter pieces by category or market (India or UK) with indicative INR and GBP
                      prices, material notes, and clear non-food packaging labels.
                    </p>
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-display text-xl font-medium text-[#29241F]">
                      02. Submit Enquiry
                    </h3>
                    <p className="text-sm text-[#5C5349] leading-relaxed">
                      Add items to your bag and share your destination address. You receive a
                      unique reference number immediately — no payment is taken online.
                    </p>
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-display text-xl font-medium text-[#29241F]">
                      03. Verify &amp; Quote
                    </h3>
                    <p className="text-sm text-[#5C5349] leading-relaxed">
                      Before any order is accepted, route eligibility, courier estimates, taxes, and
                      applicable import duties are verified and confirmed in writing.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm">
                  <div className="space-y-1.5">
                    <h3 className="font-medium text-[#29241F]">
                      Decorative Packaging vs. Edible Sweets
                    </h3>
                    <p className="text-[#5C5349] leading-relaxed">
                      Decorative laddoo boxes listed on this site are empty, non-food gifting boxes
                      only. Edible items require separate allergen, shelf-life, and food-import
                      verification.
                    </p>
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="font-medium text-[#29241F]">Cross-Border Honesty</h3>
                    <p className="text-[#5C5349] leading-relaxed">
                      We avoid claiming handmade or ethically sourced origins unless verified with
                      our partner sellers, and never quote unverified customs duties.{' '}
                      <button
                        type="button"
                        onClick={() => navigate('shipping')}
                        className="text-[#7D5C34] underline underline-offset-4 hover:text-[#29241F] cursor-pointer"
                      >
                        Read full guidance
                      </button>
                    </p>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}

        {view === 'shop' && renderCatalogueSection('h1')}

        {view === 'product' &&
          (selectedProduct ? (
            <ProductDetailView
              product={selectedProduct}
              currencyDisplay={currencyDisplay}
              onBack={() => navigate('shop')}
              onAddToBag={handleAddToBag}
              onNavigateShipping={() => navigate('shipping')}
            />
          ) : (
            <section className="max-w-[820px] mx-auto px-5 py-20 text-center space-y-4">
              <p className="font-display text-2xl text-[#29241F]">Product unavailable</p>
              <button
                type="button"
                onClick={() => navigate('shop')}
                className="px-6 py-2.5 bg-[#29241F] text-[#FBF9F5] text-sm font-medium rounded-sm cursor-pointer"
              >
                Return to Catalogue
              </button>
            </section>
          ))}

        {view === 'enquiry' && (
          <EnquiryCheckoutView
            items={bagItems}
            currencyDisplay={currencyDisplay}
            onRemoveItem={handleRemoveFromBag}
            onBackToShop={() => navigate('shop')}
            onEnquirySubmitted={handleEnquirySubmitted}
          />
        )}

        {view === 'confirmation' && confirmedEnquiry && (
          <EnquiryConfirmationView
            enquiry={confirmedEnquiry}
            onReturnHome={() => navigate('home')}
            onContinueShopping={() => navigate('shop')}
          />
        )}

        {view === 'about' && <AboutPage onNavigate={navigate} />}
        {view === 'shipping' && <ShippingPage onNavigate={navigate} />}
        {view === 'faq' && <FaqPage />}
        {view === 'privacy' && <PrivacyReturnsPage />}
        {view === 'contact' && <ContactPage onNavigate={navigate} />}
        {view === 'admin' && <AdminPortal onCatalogueChanged={() => void fetchProducts()} />}
      </main>

      <Footer onNavigate={navigate} />

      <BagDrawer
        open={bagOpen}
        items={bagItems}
        currencyDisplay={currencyDisplay}
        onClose={() => setBagOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemoveFromBag}
        onProceedToEnquiry={() => {
          setBagOpen(false);
          navigate('enquiry');
        }}
      />

      {/* Lightweight Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 bg-[#29241F] text-[#FBF9F5] text-xs md:text-sm font-medium rounded-sm shadow-md whitespace-nowrap"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
