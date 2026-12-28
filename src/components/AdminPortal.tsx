import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Download,
  Lock,
  LogOut,
  Pencil,
  Plus,
  X,
} from 'lucide-react';
import {
  ENQUIRY_STATUSES,
  PRODUCT_CATEGORIES,
  type AdminSessionStatus,
  type AdminSummary,
  type EnquiryStatus,
  type MarketRegion,
  type OrderEnquiry,
  type Product,
  type ProductCategory,
  type ProductType,
} from '../types';
import { formatDate, formatGBP, formatINR } from '../utils/format';

interface AdminPortalProps {
  onCatalogueChanged: () => void;
}

type AdminTab = 'overview' | 'products' | 'enquiries';

interface ProductFormState {
  id?: string;
  name: string;
  category: ProductCategory;
  market: MarketRegion;
  productType: ProductType;
  origin: string;
  materials: string;
  description: string;
  careNote: string;
  imageUrl: string;
  priceINR: string;
  priceGBP: string;
  stock: string;
  active: boolean;
}

const DEFAULT_FORM: ProductFormState = {
  name: '',
  category: 'Traditional Clothing',
  market: 'India',
  productType: 'wearable',
  origin: '',
  materials: '',
  description: '',
  careNote: '',
  imageUrl: '/src/assets/images/cbg_laddoo_packaging_1798440097103.jpg',
  priceINR: '',
  priceGBP: '',
  stock: '10',
  active: true,
};

const PRESET_IMAGES = [
  { label: 'Silk Saree (India)', url: '/src/assets/images/cbg_silk_saree_1798440096479.jpg' },
  { label: 'Kundan Jewellery (India)', url: '/src/assets/images/cbg_kundan_set_1798440095569.jpg' },
  { label: 'Decorative Laddoo Box', url: '/src/assets/images/cbg_laddoo_packaging_1798440097103.jpg' },
  { label: 'Brass Diya Hamper', url: '/src/assets/images/cbg_brass_hamper_1798440095823.jpg' },
  { label: 'Herringbone Waistcoat (UK)', url: '/src/assets/images/cbg_uk_waistcoat_1798440097918.jpg' },
  { label: 'Cashmere Wrap (UK)', url: '/src/assets/images/cbg_uk_cashmere_wrap_1798440098258.jpg' },
];

export function AdminPortal({ onCatalogueChanged }: AdminPortalProps) {
  // Bearer token held strictly in React memory (never localStorage / sessionStorage)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [sessionStatus, setSessionStatus] = useState<AdminSessionStatus | null>(null);
  const [loadingSession, setLoadingSession] = useState(true);

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [summary, setSummary] = useState<AdminSummary | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [enquiries, setEnquiries] = useState<OrderEnquiry[]>([]);
  const [dataError, setDataError] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const [expandedEnquiryId, setExpandedEnquiryId] = useState<string | null>(null);
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  const [modalOpen, setModalOpen] = useState(false);
  const [formState, setFormState] = useState<ProductFormState>(DEFAULT_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [savingProduct, setSavingProduct] = useState(false);

  const authHeaders = useCallback(
    (tokenOverride?: string | null): Record<string, string> => {
      const t = tokenOverride ?? authToken;
      return t ? { Authorization: `Bearer ${t}` } : {};
    },
    [authToken],
  );

  const checkSession = useCallback(async (tokenOverride?: string | null) => {
    setLoadingSession(true);
    try {
      const res = await fetch('/api/admin/session', {
        headers: authHeaders(tokenOverride),
      });
      const data = (await res.json()) as AdminSessionStatus;
      setSessionStatus(data);
      if (!data.authenticated && (tokenOverride ?? authToken)) {
        setAuthToken(null);
      }
    } catch {
      setSessionStatus({ authenticated: false, configured: true, usingEnvPasscode: false });
    } finally {
      setLoadingSession(false);
    }
  }, [authHeaders, authToken]);

  const loadDashboardData = useCallback(async (token: string) => {
    setDataError(null);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [sumRes, prodRes, enqRes] = await Promise.all([
        fetch('/api/admin/summary', { headers }),
        fetch('/api/admin/products', { headers }),
        fetch('/api/admin/enquiries', { headers }),
      ]);
      if (sumRes.status === 401 || prodRes.status === 401 || enqRes.status === 401) {
        setAuthToken(null);
        setSessionStatus((prev) => (prev ? { ...prev, authenticated: false } : null));
        return;
      }
      const sumData = (await sumRes.json()) as { summary: AdminSummary };
      const prodData = (await prodRes.json()) as { products: Product[] };
      const enqData = (await enqRes.json()) as { enquiries: OrderEnquiry[] };
      setSummary(sumData.summary);
      setProducts(prodData.products);
      setEnquiries(enqData.enquiries);
      const drafts: Record<string, string> = {};
      for (const e of enqData.enquiries) {
        drafts[e.id] = e.adminNote || '';
      }
      setNoteDrafts(drafts);
    } catch {
      setDataError('Could not load dashboard data. Please refresh and try again.');
    }
  }, []);

  useEffect(() => {
    void checkSession(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (authToken) {
      void loadDashboardData(authToken);
    }
  }, [authToken, loadDashboardData]);

  const flashNotice = (msg: string) => {
    setActionNotice(msg);
    window.setTimeout(() => setActionNotice(null), 3500);
  };

  const handleSetup = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (password.length < 8) {
      setAuthError('Choose a password with at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Could not complete setup.');
        return;
      }
      setPassword('');
      setConfirmPassword('');
      setAuthToken(data.token);
      setSessionStatus({ authenticated: true, configured: true, usingEnvPasscode: false });
    } catch {
      setAuthError('Network error during setup. Please try again.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Invalid password.');
        return;
      }
      setPassword('');
      setAuthToken(data.token);
      setSessionStatus((prev) => (prev ? { ...prev, authenticated: true } : null));
    } catch {
      setAuthError('Network error during sign-in. Please try again.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = async () => {
    if (authToken) {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: authHeaders(),
      }).catch(() => undefined);
    }
    setAuthToken(null);
    setSummary(null);
    setProducts([]);
    setEnquiries([]);
    setSessionStatus((prev) => (prev ? { ...prev, authenticated: false } : null));
  };

  const openCreateModal = () => {
    setFormState(DEFAULT_FORM);
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setFormState({
      id: product.id,
      name: product.name,
      category: product.category,
      market: product.market,
      productType: product.productType,
      origin: product.origin,
      materials: product.materials,
      description: product.description,
      careNote: product.careNote,
      imageUrl: product.imageUrl,
      priceINR: String(product.priceINR),
      priceGBP: String(product.priceGBP),
      stock: String(product.stock),
      active: product.active,
    });
    setFormError(null);
    setModalOpen(true);
  };

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    if (!authToken) return;
    setFormError(null);
    setSavingProduct(true);
    try {
      const payload = {
        name: formState.name,
        category: formState.category,
        market: formState.market,
        productType: formState.productType,
        origin: formState.origin,
        materials: formState.materials,
        description: formState.description,
        careNote: formState.careNote,
        imageUrl: formState.imageUrl,
        priceINR: Number(formState.priceINR),
        priceGBP: Number(formState.priceGBP),
        stock: Number(formState.stock),
        active: formState.active,
      };
      const isEdit = Boolean(formState.id);
      const url = isEdit ? `/api/admin/products/${formState.id}` : '/api/admin/products';
      const res = await fetch(url, {
        method: isEdit ? 'PATCH' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFormError(data.error || 'Could not save product.');
        return;
      }
      setModalOpen(false);
      await loadDashboardData(authToken);
      onCatalogueChanged();
      flashNotice(isEdit ? 'Product updated.' : 'Product added to catalogue.');
    } catch {
      setFormError('Network error while saving product.');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleToggleActive = async (product: Product) => {
    if (!authToken) return;
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ active: !product.active }),
      });
      if (!res.ok) return;
      await loadDashboardData(authToken);
      onCatalogueChanged();
      flashNotice(product.active ? 'Listing deactivated.' : 'Listing activated.');
    } catch {
      setDataError('Could not update listing status.');
    }
  };

  const handleStatusChange = async (enquiryId: string, status: EnquiryStatus) => {
    if (!authToken) return;
    try {
      const res = await fetch(`/api/admin/enquiries/${enquiryId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) return;
      await loadDashboardData(authToken);
      flashNotice(`Enquiry ${enquiryId} marked as ${status}.`);
    } catch {
      setDataError('Could not update enquiry status.');
    }
  };

  const handleSaveAdminNote = async (enquiryId: string) => {
    if (!authToken) return;
    try {
      const res = await fetch(`/api/admin/enquiries/${enquiryId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ adminNote: noteDrafts[enquiryId] || '' }),
      });
      if (!res.ok) return;
      await loadDashboardData(authToken);
      flashNotice('Internal note saved.');
    } catch {
      setDataError('Could not save internal note.');
    }
  };

  const handleExportCsv = async () => {
    if (!authToken) return;
    try {
      const res = await fetch('/api/admin/enquiries/export', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (!res.ok) return;
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'cbg-enquiries.csv';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      setDataError('Could not export CSV.');
    }
  };

  if (loadingSession) {
    return (
      <section className="max-w-[520px] mx-auto px-5 py-24 text-center text-sm text-[#5C5349]">
        Checking admin session…
      </section>
    );
  }

  // First-Run Setup or Sign-In Screen
  if (!authToken || !sessionStatus?.authenticated) {
    const needsSetup = sessionStatus && !sessionStatus.configured;
    return (
      <section className="max-w-[460px] mx-auto px-5 py-16 md:py-24">
        <div className="bg-[#EEE7DC] border border-[#E2D9CB] rounded-sm p-8 space-y-6">
          <div className="space-y-2">
            <Lock className="w-6 h-6 text-[#9B7545] stroke-[1.5]" aria-hidden="true" />
            <h1 className="font-display text-3xl font-medium text-[#29241F]">
              {needsSetup ? 'Set Up Admin Access' : 'Admin Sign In'}
            </h1>
            <p className="text-sm text-[#5C5349] leading-relaxed">
              {needsSetup
                ? 'No admin password is configured yet. Create a password to secure product management and customer enquiries. It is stored as a salted hash on the server.'
                : 'Sign in with your administrator password to manage catalogue listings, stock, and customer order enquiries.'}
            </p>
          </div>

          {authError && (
            <div
              role="alert"
              className="p-3 border border-[#8E3B2E]/40 bg-[#FBF2F0] text-[#7A2D21] text-xs rounded-sm"
            >
              {authError}
            </div>
          )}

          <form onSubmit={needsSetup ? handleSetup : handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="adminPassword"
                className="block text-sm font-medium text-[#29241F] mb-1.5"
              >
                {needsSetup ? 'Create Password (min. 8 characters)' : 'Password'}
              </label>
              <input
                id="adminPassword"
                type="password"
                required
                minLength={needsSetup ? 8 : 1}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={needsSetup ? 'new-password' : 'current-password'}
                className="w-full h-11 px-3.5 bg-[#FBF9F5] border border-[#D4C8B8] rounded-sm text-sm text-[#29241F] focus:border-[#9B7545]"
              />
            </div>

            {needsSetup && (
              <div>
                <label
                  htmlFor="adminPasswordConfirm"
                  className="block text-sm font-medium text-[#29241F] mb-1.5"
                >
                  Confirm Password
                </label>
                <input
                  id="adminPasswordConfirm"
                  type="password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  className="w-full h-11 px-3.5 bg-[#FBF9F5] border border-[#D4C8B8] rounded-sm text-sm text-[#29241F] focus:border-[#9B7545]"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={authSubmitting}
              className="w-full h-11 bg-[#29241F] text-[#FBF9F5] text-sm font-medium rounded-sm hover:bg-[#3d362e] disabled:opacity-50 cursor-pointer transition-colors"
            >
              {authSubmitting
                ? 'Please wait…'
                : needsSetup
                  ? 'Save Password & Enter Dashboard'
                  : 'Sign In'}
            </button>
          </form>

          <p className="text-xs text-[#5C5349] leading-relaxed">
            For shared deployments, configure <code className="font-mono">ADMIN_PASSCODE</code> in
            server secrets to override the local setup password.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-[1200px] mx-auto px-5 md:px-8 py-10 md:py-14 space-y-8">
      {/* Header & Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E2D9CB]">
        <div>
          <p className="text-xs tracking-wide text-[#5C5349] mb-1">Store Management</p>
          <h1 className="font-display text-3xl md:text-4xl font-medium text-[#29241F]">
            Admin Dashboard
          </h1>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="inline-flex items-center p-1 bg-[#EEE7DC] rounded-sm border border-[#E2D9CB]">
            {(['overview', 'products', 'enquiries'] as AdminTab[]).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`px-3.5 py-1.5 text-xs font-medium capitalize rounded-sm whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  activeTab === tab
                    ? 'bg-[#FBF9F5] text-[#29241F]'
                    : 'text-[#5C5349] hover:text-[#29241F]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#E2D9CB] text-xs font-medium text-[#29241F] hover:bg-[#EEE7DC] rounded-sm cursor-pointer whitespace-nowrap shrink-0 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {actionNotice && (
        <div
          role="status"
          className="px-4 py-3 bg-[#EEE7DC] border border-[#9B7545]/40 text-sm text-[#29241F] rounded-sm"
        >
          {actionNotice}
        </div>
      )}

      {dataError && (
        <div
          role="alert"
          className="px-4 py-3 border border-[#8E3B2E]/40 bg-[#FBF2F0] text-[#7A2D21] text-sm rounded-sm"
        >
          {dataError}
        </div>
      )}

      {/* Overview Tab */}
      {activeTab === 'overview' && summary && (
        <div className="space-y-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="bg-[#EEE7DC] border border-[#E2D9CB] rounded-sm p-6">
              <p className="text-xs text-[#5C5349] mb-2">Active Listings</p>
              <p className="font-display text-3xl text-[#29241F] tabular-nums">
                {summary.activeProducts}
                <span className="text-base font-sans text-[#5C5349] ml-1.5">
                  / {summary.totalProducts}
                </span>
              </p>
            </div>
            <div className="bg-[#EEE7DC] border border-[#E2D9CB] rounded-sm p-6">
              <p className="text-xs text-[#5C5349] mb-2">Low Stock (&le; 6 units)</p>
              <p className="font-display text-3xl text-[#29241F] tabular-nums">
                {summary.lowStockProducts}
              </p>
            </div>
            <div className="bg-[#EEE7DC] border border-[#E2D9CB] rounded-sm p-6">
              <p className="text-xs text-[#5C5349] mb-2">Open Enquiries</p>
              <p className="font-display text-3xl text-[#29241F] tabular-nums">
                {summary.openEnquiries}
                <span className="text-base font-sans text-[#5C5349] ml-1.5">
                  / {summary.totalEnquiries}
                </span>
              </p>
            </div>
            <div className="bg-[#EEE7DC] border border-[#E2D9CB] rounded-sm p-6">
              <p className="text-xs text-[#5C5349] mb-2">Open Enquiry Value (Indicative)</p>
              <p className="text-xl font-medium text-[#29241F] tabular-nums">
                {formatGBP(summary.indicativePipelineGBP)}
              </p>
              <p className="text-xs text-[#5C5349] tabular-nums mt-0.5">
                {formatINR(summary.indicativePipelineINR)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                setActiveTab('products');
                openCreateModal();
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#29241F] text-[#FBF9F5] text-sm font-medium rounded-sm hover:bg-[#3d362e] cursor-pointer transition-colors"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Add New Product</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('enquiries')}
              className="px-5 py-2.5 border border-[#29241F] text-[#29241F] text-sm font-medium rounded-sm hover:bg-[#EEE7DC] cursor-pointer transition-colors"
            >
              Review Order Enquiries
            </button>
          </div>
        </div>
      )}

      {/* Products Tab */}
      {activeTab === 'products' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <p className="text-sm text-[#5C5349] tabular-nums">
              {products.length} total catalogue entries ({products.filter((p) => p.active).length}{' '}
              active)
            </p>
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#29241F] text-[#FBF9F5] text-xs font-medium rounded-sm hover:bg-[#3d362e] cursor-pointer transition-colors"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Add Product</span>
            </button>
          </div>

          <div className="overflow-x-auto border border-[#E2D9CB] rounded-sm">
            <table className="w-full text-sm text-left border-collapse min-w-[720px]">
              <thead>
                <tr className="bg-[#EEE7DC] text-xs text-[#5C5349] border-b border-[#E2D9CB]">
                  <th className="py-3 px-4 font-medium">Product</th>
                  <th className="py-3 px-4 font-medium">Category / Market</th>
                  <th className="py-3 px-4 font-medium text-right">INR</th>
                  <th className="py-3 px-4 font-medium text-right">GBP</th>
                  <th className="py-3 px-4 font-medium text-right">Stock</th>
                  <th className="py-3 px-4 font-medium">Visibility</th>
                  <th className="py-3 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2D9CB] bg-[#FBF9F5]">
                {products.map((product) => (
                  <tr key={product.id} className={!product.active ? 'opacity-65' : ''}>
                    <td className="py-3.5 px-4">
                      <p className="font-medium text-[#29241F]">{product.name}</p>
                      <p className="text-xs text-[#5C5349] tabular-nums">{product.id}</p>
                    </td>
                    <td className="py-3.5 px-4 text-[#5C5349]">
                      {product.category} &middot; {product.market}
                    </td>
                    <td className="py-3.5 px-4 text-right tabular-nums text-[#29241F]">
                      {formatINR(product.priceINR)}
                    </td>
                    <td className="py-3.5 px-4 text-right tabular-nums text-[#29241F]">
                      {formatGBP(product.priceGBP)}
                    </td>
                    <td className="py-3.5 px-4 text-right tabular-nums text-[#29241F]">
                      {product.stock}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-medium text-[#29241F]">
                      {product.active ? 'Active' : 'Inactive'}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-3">
                      <button
                        type="button"
                        onClick={() => openEditModal(product)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#7D5C34] hover:text-[#29241F] cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleActive(product)}
                        className="text-xs font-medium text-[#5C5349] hover:text-[#29241F] underline underline-offset-4 cursor-pointer"
                      >
                        {product.active ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Enquiries Tab */}
      {activeTab === 'enquiries' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <p className="text-sm text-[#5C5349] tabular-nums">
              {enquiries.length} order enquiries recorded
            </p>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-2 px-4 py-2 border border-[#E2D9CB] bg-[#FBF9F5] text-xs font-medium text-[#29241F] hover:bg-[#EEE7DC] rounded-sm cursor-pointer transition-colors"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Export CSV</span>
            </button>
          </div>

          {enquiries.length === 0 ? (
            <div className="p-10 text-center bg-[#EEE7DC]/60 border border-[#E2D9CB] rounded-sm text-sm text-[#5C5349]">
              No order enquiries received yet.
            </div>
          ) : (
            <div className="border border-[#E2D9CB] rounded-sm divide-y divide-[#E2D9CB] bg-[#FBF9F5]">
              {enquiries.map((enquiry) => {
                const isExpanded = expandedEnquiryId === enquiry.id;
                return (
                  <div key={enquiry.id} className="p-5 space-y-4">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <p className="text-xs text-[#5C5349] tabular-nums">
                          {enquiry.id} &middot; {formatDate(enquiry.createdAt)} &middot;{' '}
                          {enquiry.destinationCountry}
                        </p>
                        <p className="font-medium text-[#29241F]">
                          {enquiry.customerName}{' '}
                          <span className="font-normal text-sm text-[#5C5349]">
                            ({enquiry.email})
                          </span>
                        </p>
                        <p className="text-xs text-[#5C5349] tabular-nums">
                          {enquiry.items.length} line item(s) &middot;{' '}
                          {formatINR(enquiry.estimatedTotalINR)} /{' '}
                          {formatGBP(enquiry.estimatedTotalGBP)}
                        </p>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <label htmlFor={`status-${enquiry.id}`} className="sr-only">
                          Status for {enquiry.id}
                        </label>
                        <select
                          id={`status-${enquiry.id}`}
                          value={enquiry.status}
                          onChange={(e) =>
                            handleStatusChange(enquiry.id, e.target.value as EnquiryStatus)
                          }
                          className="h-9 px-3 bg-[#EEE7DC] border border-[#D4C8B8] rounded-sm text-xs font-medium text-[#29241F]"
                        >
                          {ENQUIRY_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>

                        <button
                          type="button"
                          onClick={() =>
                            setExpandedEnquiryId(isExpanded ? null : enquiry.id)
                          }
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#5C5349] hover:text-[#29241F] cursor-pointer px-2 py-1"
                        >
                          <span>{isExpanded ? 'Hide' : 'Details'}</span>
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="pt-4 border-t border-[#E2D9CB] grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                        <div className="space-y-3">
                          <div>
                            <p className="text-xs text-[#5C5349] mb-1">Delivery Address</p>
                            <p className="text-[#29241F] whitespace-pre-line">{enquiry.address}</p>
                          </div>
                          <div>
                            <p className="text-xs text-[#5C5349] mb-1">Items Requested</p>
                            <ul className="space-y-1">
                              {enquiry.items.map((item) => (
                                <li key={item.productId} className="text-[#29241F] tabular-nums">
                                  {item.quantity}&times; {item.name} ({formatINR(item.priceINR)} /{' '}
                                  {formatGBP(item.priceGBP)})
                                </li>
                              ))}
                            </ul>
                          </div>
                          {enquiry.note && (
                            <div>
                              <p className="text-xs text-[#5C5349] mb-1">Customer Note</p>
                              <p className="text-[#29241F]">{enquiry.note}</p>
                            </div>
                          )}
                        </div>

                        <div className="space-y-2">
                          <label
                            htmlFor={`note-${enquiry.id}`}
                            className="block text-xs text-[#5C5349]"
                          >
                            Internal Admin Note
                          </label>
                          <textarea
                            id={`note-${enquiry.id}`}
                            rows={3}
                            value={noteDrafts[enquiry.id] ?? ''}
                            onChange={(e) =>
                              setNoteDrafts((prev) => ({
                                ...prev,
                                [enquiry.id]: e.target.value,
                              }))
                            }
                            placeholder="Record shipping quote checks, seller confirmation, or follow-up dates…"
                            className="w-full px-3 py-2 bg-[#FBF9F5] border border-[#D4C8B8] rounded-sm text-sm text-[#29241F]"
                          />
                          <button
                            type="button"
                            onClick={() => handleSaveAdminNote(enquiry.id)}
                            className="px-4 py-1.5 bg-[#29241F] text-[#FBF9F5] text-xs font-medium rounded-sm hover:bg-[#3d362e] cursor-pointer"
                          >
                            Save Note
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Create / Edit Product Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#29241F]/50"
          role="dialog"
          aria-modal="true"
          aria-label={formState.id ? 'Edit product' : 'Add new product'}
        >
          <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto bg-[#FBF9F5] border border-[#E2D9CB] rounded-sm p-6 md:p-8 space-y-5">
            <div className="flex items-center justify-between border-b border-[#E2D9CB] pb-4">
              <h2 className="font-display text-2xl font-medium text-[#29241F]">
                {formState.id ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="w-8 h-8 inline-flex items-center justify-center text-[#5C5349] hover:text-[#29241F] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div
                role="alert"
                className="p-3 border border-[#8E3B2E]/40 bg-[#FBF2F0] text-[#7A2D21] text-xs rounded-sm"
              >
                {formError}
              </div>
            )}

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#29241F] mb-1">
                  Product Name *
                </label>
                <input
                  type="text"
                  required
                  value={formState.name}
                  onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                  className="w-full h-10 px-3 bg-[#FBF9F5] border border-[#D4C8B8] rounded-sm text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#29241F] mb-1">Category</label>
                  <select
                    value={formState.category}
                    onChange={(e) =>
                      setFormState({ ...formState, category: e.target.value as ProductCategory })
                    }
                    className="w-full h-10 px-2.5 bg-[#FBF9F5] border border-[#D4C8B8] rounded-sm text-sm"
                  >
                    {PRODUCT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#29241F] mb-1">Market</label>
                  <select
                    value={formState.market}
                    onChange={(e) =>
                      setFormState({ ...formState, market: e.target.value as MarketRegion })
                    }
                    className="w-full h-10 px-2.5 bg-[#FBF9F5] border border-[#D4C8B8] rounded-sm text-sm"
                  >
                    <option value="India">India</option>
                    <option value="United Kingdom">United Kingdom</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#29241F] mb-1">Type</label>
                  <select
                    value={formState.productType}
                    onChange={(e) =>
                      setFormState({ ...formState, productType: e.target.value as ProductType })
                    }
                    className="w-full h-10 px-2.5 bg-[#FBF9F5] border border-[#D4C8B8] rounded-sm text-sm"
                  >
                    <option value="wearable">Heritage Apparel</option>
                    <option value="jewellery">Jewellery</option>
                    <option value="non-food-packaging">Decorative Box (Non-Food)</option>
                    <option value="decor">Decor &amp; Gifting</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#29241F] mb-1">
                    Price (INR) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={formState.priceINR}
                    onChange={(e) => setFormState({ ...formState, priceINR: e.target.value })}
                    className="w-full h-10 px-3 bg-[#FBF9F5] border border-[#D4C8B8] rounded-sm text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#29241F] mb-1">
                    Price (GBP) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={formState.priceGBP}
                    onChange={(e) => setFormState({ ...formState, priceGBP: e.target.value })}
                    className="w-full h-10 px-3 bg-[#FBF9F5] border border-[#D4C8B8] rounded-sm text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#29241F] mb-1">Stock *</label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    required
                    value={formState.stock}
                    onChange={(e) => setFormState({ ...formState, stock: e.target.value })}
                    className="w-full h-10 px-3 bg-[#FBF9F5] border border-[#D4C8B8] rounded-sm text-sm tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#29241F] mb-1">
                  Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={formState.description}
                  onChange={(e) => setFormState({ ...formState, description: e.target.value })}
                  className="w-full px-3 py-2 bg-[#FBF9F5] border border-[#D4C8B8] rounded-sm text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#29241F] mb-1">
                    Origin / Dispatch
                  </label>
                  <input
                    type="text"
                    value={formState.origin}
                    onChange={(e) => setFormState({ ...formState, origin: e.target.value })}
                    placeholder="e.g. Dispatched from Jaipur, India"
                    className="w-full h-10 px-3 bg-[#FBF9F5] border border-[#D4C8B8] rounded-sm text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#29241F] mb-1">
                    Materials Note
                  </label>
                  <input
                    type="text"
                    value={formState.materials}
                    onChange={(e) => setFormState({ ...formState, materials: e.target.value })}
                    className="w-full h-10 px-3 bg-[#FBF9F5] border border-[#D4C8B8] rounded-sm text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#29241F] mb-1">
                  Product Image URL
                </label>
                <input
                  type="text"
                  value={formState.imageUrl}
                  onChange={(e) => setFormState({ ...formState, imageUrl: e.target.value })}
                  className="w-full h-10 px-3 bg-[#FBF9F5] border border-[#D4C8B8] rounded-sm text-sm mb-2"
                />
                <div className="flex flex-wrap gap-2">
                  {PRESET_IMAGES.map((preset) => (
                    <button
                      key={preset.url}
                      type="button"
                      onClick={() => setFormState({ ...formState, imageUrl: preset.url })}
                      className="text-[11px] px-2 py-1 border border-[#E2D9CB] bg-[#EEE7DC]/60 hover:bg-[#EEE7DC] text-[#5C5349] rounded-sm cursor-pointer"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex items-center gap-2.5 text-sm text-[#29241F] cursor-pointer">
                <input
                  type="checkbox"
                  checked={formState.active}
                  onChange={(e) => setFormState({ ...formState, active: e.target.checked })}
                  className="w-4 h-4 accent-[#29241F]"
                />
                <span>Active (visible in storefront catalogue)</span>
              </label>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E2D9CB]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-sm text-[#5C5349] hover:text-[#29241F] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProduct}
                  className="px-6 py-2 bg-[#29241F] text-[#FBF9F5] text-sm font-medium rounded-sm hover:bg-[#3d362e] disabled:opacity-50 cursor-pointer"
                >
                  {savingProduct ? 'Saving…' : formState.id ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
