import { useEffect } from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import type { BagItem, CurrencyDisplay } from '../types';
import { formatGBP, formatINR, formatPricePair } from '../utils/format';
import { ProductImage } from './ProductImage';

interface BagDrawerProps {
  open: boolean;
  items: BagItem[];
  currencyDisplay: CurrencyDisplay;
  onClose: () => void;
  onUpdateQty: (productId: string, delta: number) => void;
  onRemove: (productId: string) => void;
  onProceedToEnquiry: () => void;
}

export function BagDrawer({
  open,
  items,
  currencyDisplay,
  onClose,
  onUpdateQty,
  onRemove,
  onProceedToEnquiry,
}: BagDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const subtotalINR = items.reduce((sum, item) => sum + item.product.priceINR * item.quantity, 0);
  const subtotalGBP = items.reduce((sum, item) => sum + item.product.priceGBP * item.quantity, 0);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
    >
      <div
        className="fixed inset-0 bg-[#29241F]/45 transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="relative z-10 w-full max-w-md bg-[#FBF9F5] h-full flex flex-col border-l border-[#E2D9CB]">
        <div className="px-6 py-5 border-b border-[#E2D9CB] flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold text-[#29241F]">
            Shopping Bag
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping bag"
            className="w-9 h-9 inline-flex items-center justify-center text-[#5C5349] hover:text-[#29241F] cursor-pointer rounded-sm"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-9 h-9 text-[#9B7545] stroke-[1.25] mb-4" aria-hidden="true" />
              <p className="font-display text-lg text-[#29241F] mb-2">Your bag is empty</p>
              <p className="text-sm text-[#5C5349] max-w-xs leading-relaxed">
                Explore our India and UK collections to add pieces to an order enquiry.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-[#E2D9CB]">
              {items.map(({ product, quantity }) => (
                <li key={product.id} className="py-5 first:pt-0 flex gap-4">
                  <ProductImage
                    src={product.imageUrl}
                    alt={product.name}
                    title={product.name}
                    className="w-20 h-20 shrink-0 rounded-sm"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-[#5C5349] mb-0.5">
                      {product.category} &middot; {product.market}
                    </p>
                    <h3 className="font-display text-base font-medium text-[#29241F] leading-snug mb-1.5">
                      {product.name}
                    </h3>
                    <p className="text-sm font-medium text-[#29241F] tabular-nums mb-3">
                      {formatPricePair(product.priceINR, product.priceGBP, currencyDisplay)}
                    </p>
                    <div className="flex items-center justify-between">
                      <div className="inline-flex items-center border border-[#E2D9CB] bg-[#FBF9F5] rounded-sm">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(product.id, -1)}
                          aria-label={`Decrease quantity of ${product.name}`}
                          className="w-8 h-8 inline-flex items-center justify-center text-[#29241F] hover:bg-[#EEE7DC] transition-colors cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center text-xs font-medium tabular-nums">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(product.id, 1)}
                          aria-label={`Increase quantity of ${product.name}`}
                          className="w-8 h-8 inline-flex items-center justify-center text-[#29241F] hover:bg-[#EEE7DC] transition-colors cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemove(product.id)}
                        aria-label={`Remove ${product.name} from bag`}
                        className="inline-flex items-center gap-1 text-xs text-[#5C5349] hover:text-[#29241F] cursor-pointer py-1 px-1.5"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="px-6 py-6 bg-[#EEE7DC] border-t border-[#E2D9CB] space-y-4">
            <div className="space-y-1.5">
              <div className="flex items-baseline justify-between text-sm">
                <span className="text-[#5C5349]">Indicative Subtotal (INR)</span>
                <span className="font-semibold text-[#29241F] tabular-nums">
                  {formatINR(subtotalINR)}
                </span>
              </div>
              <div className="flex items-baseline justify-between text-sm">
                <span className="text-[#5C5349]">Indicative Subtotal (GBP)</span>
                <span className="font-semibold text-[#29241F] tabular-nums">
                  {formatGBP(subtotalGBP)}
                </span>
              </div>
            </div>

            <p className="text-xs text-[#5C5349] leading-relaxed">
              Order enquiries do not take payment. Delivery charges, import duties, and taxes are
              confirmed separately before purchase.
            </p>

            <button
              type="button"
              onClick={onProceedToEnquiry}
              className="w-full py-3 px-5 bg-[#29241F] text-[#FBF9F5] text-sm font-medium rounded-sm hover:bg-[#3d362e] transition-colors cursor-pointer"
            >
              Proceed to Order Enquiry
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
