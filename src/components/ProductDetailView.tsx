import { useState } from 'react';
import { ArrowLeft, Minus, Plus, ShieldCheck } from 'lucide-react';
import type { CurrencyDisplay, Product } from '../types';
import { formatGBP, formatINR, formatProductTypeLabel } from '../utils/format';
import { ProductImage } from './ProductImage';

interface ProductDetailViewProps {
  product: Product;
  currencyDisplay: CurrencyDisplay;
  onBack: () => void;
  onAddToBag: (product: Product, quantity: number) => void;
  onNavigateShipping: () => void;
}

export function ProductDetailView({
  product,
  currencyDisplay,
  onBack,
  onAddToBag,
  onNavigateShipping,
}: ProductDetailViewProps) {
  const [quantity, setQuantity] = useState(1);

  const isOutOfStock = product.stock <= 0;
  const maxQty = Math.max(1, Math.min(product.stock, 99));

  return (
    <section className="max-w-[1200px] mx-auto px-5 md:px-8 py-10 md:py-14">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm text-[#5C5349] hover:text-[#29241F] mb-8 cursor-pointer transition-colors"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Back to Collection</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Left: Sticky Product Gallery */}
        <div className="lg:col-span-7 lg:sticky lg:top-24">
          <ProductImage
            src={product.imageUrl}
            alt={product.name}
            title={product.name}
            className="aspect-[4/3] w-full rounded-sm border border-[#E2D9CB]"
          />
          <p className="text-xs text-[#5C5349] mt-3 leading-relaxed">
            Illustrative preview photograph for prototype review. Final verified seller imagery will
            be confirmed prior to public launch.
          </p>
        </div>

        {/* Right: Contiguous Purchase Module */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-3 pb-6 border-b border-[#E2D9CB]">
            <p className="text-xs tracking-wide text-[#5C5349]">
              {product.category} &middot; {product.market} &middot;{' '}
              {formatProductTypeLabel(product.productType)}
            </p>
            <h1 className="font-display text-3xl md:text-4xl font-medium text-[#29241F] leading-tight">
              {product.name}
            </h1>
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 pt-1 tabular-nums">
              {(currencyDisplay === 'BOTH' || currencyDisplay === 'INR') && (
                <span className="text-2xl font-medium text-[#29241F]">
                  {formatINR(product.priceINR)}
                </span>
              )}
              {currencyDisplay === 'BOTH' && (
                <span className="text-sm text-[#5C5349]" aria-hidden="true">
                  /
                </span>
              )}
              {(currencyDisplay === 'BOTH' || currencyDisplay === 'GBP') && (
                <span className="text-2xl font-medium text-[#29241F]">
                  {formatGBP(product.priceGBP)}
                </span>
              )}
            </div>
            <p className="text-xs text-[#5C5349]">
              Indicative prices only; live conversion is not applied in this prototype.
            </p>
          </div>

          <p className="text-[15px] text-[#29241F] leading-relaxed">{product.description}</p>

          {product.productType === 'non-food-packaging' && (
            <div className="bg-[#EEE7DC] border border-[#E2D9CB] rounded-sm p-4 text-sm text-[#29241F] leading-relaxed">
              <p className="font-medium mb-1">Decorative Packaging — Non-Food Item</p>
              <p className="text-xs text-[#5C5349]">
                This listing is for empty decorative laddoo boxes only. Edible sweets are not
                included and are subject to separate food-safety and import compliance checks.
              </p>
            </div>
          )}

          {/* Availability & Quantity */}
          <div className="space-y-4 pt-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#5C5349]">Availability</span>
              <span className="font-medium text-[#29241F] tabular-nums">
                {isOutOfStock
                  ? 'Currently unavailable'
                  : product.stock <= 6
                    ? `Low stock (${product.stock} remaining)`
                    : `In stock (${product.stock} available)`}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className="inline-flex items-center border border-[#E2D9CB] bg-[#FBF9F5] rounded-sm">
                <button
                  type="button"
                  disabled={isOutOfStock || quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-11 h-11 inline-flex items-center justify-center text-[#29241F] hover:bg-[#EEE7DC] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition-colors"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center text-sm font-medium tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  disabled={isOutOfStock || quantity >= maxQty}
                  onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                  aria-label="Increase quantity"
                  className="w-11 h-11 inline-flex items-center justify-center text-[#29241F] hover:bg-[#EEE7DC] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={isOutOfStock}
                onClick={() => onAddToBag(product, quantity)}
                className="flex-1 h-11 px-6 bg-[#29241F] text-[#FBF9F5] text-sm font-medium rounded-sm hover:bg-[#3d362e] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                {isOutOfStock ? 'Out of Stock' : 'Add to Bag'}
              </button>
            </div>

            <p className="text-xs text-[#5C5349] flex items-start gap-2 leading-relaxed">
              <ShieldCheck className="w-4 h-4 text-[#9B7545] shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                No payment is collected online. Submitting an order enquiry lets us verify route
                eligibility, courier timing, and any applicable duties before you confirm.
              </span>
            </p>
          </div>

          {/* Origin, Materials & Care */}
          <dl className="divide-y divide-[#E2D9CB] border-t border-b border-[#E2D9CB] text-sm">
            <div className="py-4">
              <dt className="text-xs font-medium text-[#5C5349] mb-1">Origin &amp; Dispatch</dt>
              <dd className="text-[#29241F] leading-relaxed">{product.origin}</dd>
            </div>
            <div className="py-4">
              <dt className="text-xs font-medium text-[#5C5349] mb-1">Materials &amp; Details</dt>
              <dd className="text-[#29241F] leading-relaxed">{product.materials}</dd>
            </div>
            <div className="py-4">
              <dt className="text-xs font-medium text-[#5C5349] mb-1">Care Guidance</dt>
              <dd className="text-[#29241F] leading-relaxed">{product.careNote}</dd>
            </div>
            <div className="py-4">
              <dt className="text-xs font-medium text-[#5C5349] mb-1">Cross-Border Shipping</dt>
              <dd className="text-[#5C5349] leading-relaxed">
                Final shipping quotes, taxes, and import duties are confirmed per destination before
                any order is accepted.{' '}
                <button
                  type="button"
                  onClick={onNavigateShipping}
                  className="text-[#7D5C34] underline underline-offset-4 hover:text-[#29241F] cursor-pointer"
                >
                  Read Shipping &amp; Customs
                </button>
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
