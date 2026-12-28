import { useState, type FormEvent } from 'react';
import { ArrowLeft, CheckCircle2, Info, Trash2 } from 'lucide-react';
import type { BagItem, CurrencyDisplay, OrderEnquiry } from '../types';
import { formatDate, formatGBP, formatINR, formatPricePair } from '../utils/format';

interface EnquiryCheckoutViewProps {
  items: BagItem[];
  currencyDisplay: CurrencyDisplay;
  onRemoveItem: (productId: string) => void;
  onBackToShop: () => void;
  onEnquirySubmitted: (enquiry: OrderEnquiry) => void;
}

export function EnquiryCheckoutView({
  items,
  currencyDisplay,
  onRemoveItem,
  onBackToShop,
  onEnquirySubmitted,
}: EnquiryCheckoutViewProps) {
  const [customerName, setCustomerName] = useState('');
  const [email, setEmail] = useState('');
  const [destinationCountry, setDestinationCountry] = useState('United Kingdom');
  const [address, setAddress] = useState('');
  const [note, setNote] = useState('');
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const subtotalINR = items.reduce((sum, item) => sum + item.product.priceINR * item.quantity, 0);
  const subtotalGBP = items.reduce((sum, item) => sum + item.product.priceGBP * item.quantity, 0);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);

    if (items.length === 0) {
      setErrorMessage('Add at least one item to your bag before submitting an enquiry.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          email,
          destinationCountry,
          address,
          note,
          consentAccepted,
          items: items.map(({ product, quantity }) => ({
            productId: product.id,
            quantity,
          })),
        }),
      });
      const data = (await response.json()) as {
        error?: string;
        enquiry?: OrderEnquiry;
      };
      if (!response.ok || !data.enquiry) {
        setErrorMessage(data.error || 'Could not submit your enquiry. Please check all fields.');
        return;
      }
      onEnquirySubmitted(data.enquiry);
    } catch {
      setErrorMessage('A network error occurred. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="max-w-[1200px] mx-auto px-5 md:px-8 py-10 md:py-14">
      <button
        type="button"
        onClick={onBackToShop}
        className="inline-flex items-center gap-2 text-sm text-[#5C5349] hover:text-[#29241F] mb-8 cursor-pointer transition-colors"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Continue Browsing</span>
      </button>

      <div className="max-w-2xl mb-8">
        <h1 className="font-display text-3xl md:text-4xl font-medium text-[#29241F] mb-3">
          Order Enquiry
        </h1>
        <p className="text-[15px] text-[#5C5349] leading-relaxed">
          Request availability, delivery estimates, and import guidance for your selected pieces.
          Once reviewed, our team responds with a confirmed quotation.
        </p>
      </div>

      {/* Explicit MVP No-Payment Disclosure */}
      <div className="mb-10 bg-[#EEE7DC] border border-[#E2D9CB] rounded-sm p-4 md:p-5 flex items-start gap-3">
        <Info className="w-5 h-5 text-[#9B7545] shrink-0 mt-0.5" aria-hidden="true" />
        <div className="text-sm text-[#29241F] leading-relaxed">
          <p className="font-medium">No payment is taken on this form.</p>
          <p className="text-xs md:text-sm text-[#5C5349] mt-0.5">
            This prototype records order enquiries only. Shipping fees, taxes, and any applicable
            India&ndash;UK customs duties are verified separately before any payment is requested.
          </p>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="bg-[#EEE7DC]/60 border border-[#E2D9CB] rounded-sm p-10 text-center">
          <p className="font-display text-xl text-[#29241F] mb-2">No items selected yet</p>
          <p className="text-sm text-[#5C5349] mb-6">
            Browse the collection and add pieces to your bag before submitting an order enquiry.
          </p>
          <button
            type="button"
            onClick={onBackToShop}
            className="px-6 py-2.5 bg-[#29241F] text-[#FBF9F5] text-sm font-medium rounded-sm hover:bg-[#3d362e] cursor-pointer transition-colors"
          >
            Explore Collection
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 space-y-6"
            noValidate
          >
            {errorMessage && (
              <div
                role="alert"
                className="p-4 border border-[#8E3B2E]/40 bg-[#FBF2F0] text-[#7A2D21] text-sm rounded-sm"
              >
                {errorMessage}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="customerName"
                  className="block text-sm font-medium text-[#29241F] mb-1.5"
                >
                  Full Name <span className="text-[#9B7545]">*</span>
                </label>
                <input
                  id="customerName"
                  name="customerName"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Priya Patel"
                  className="w-full h-11 px-3.5 bg-[#FBF9F5] border border-[#D4C8B8] rounded-sm text-sm text-[#29241F] placeholder:text-[#5C5349]/60 focus:border-[#9B7545] transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-[#29241F] mb-1.5"
                >
                  Email Address <span className="text-[#9B7545]">*</span>
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full h-11 px-3.5 bg-[#FBF9F5] border border-[#D4C8B8] rounded-sm text-sm text-[#29241F] placeholder:text-[#5C5349]/60 focus:border-[#9B7545] transition-colors"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="destinationCountry"
                className="block text-sm font-medium text-[#29241F] mb-1.5"
              >
                Destination Country <span className="text-[#9B7545]">*</span>
              </label>
              <select
                id="destinationCountry"
                name="destinationCountry"
                required
                value={destinationCountry}
                onChange={(e) => setDestinationCountry(e.target.value)}
                className="w-full h-11 px-3.5 bg-[#FBF9F5] border border-[#D4C8B8] rounded-sm text-sm text-[#29241F] focus:border-[#9B7545] transition-colors"
              >
                <option value="United Kingdom">United Kingdom</option>
                <option value="India">India</option>
                <option value="Other International Route">Other International Route</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="address"
                className="block text-sm font-medium text-[#29241F] mb-1.5"
              >
                Delivery Address &amp; Postcode / PIN <span className="text-[#9B7545]">*</span>
              </label>
              <textarea
                id="address"
                name="address"
                required
                rows={3}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Street address, city, county/state, and postcode or PIN code"
                className="w-full px-3.5 py-3 bg-[#FBF9F5] border border-[#D4C8B8] rounded-sm text-sm text-[#29241F] placeholder:text-[#5C5349]/60 focus:border-[#9B7545] transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="note"
                className="block text-sm font-medium text-[#29241F] mb-1.5"
              >
                Optional Notes (event date, sizing, bulk gifting)
              </label>
              <textarea
                id="note"
                name="note"
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Share any occasion deadlines, gift-wrapping preferences, or questions about import rules."
                className="w-full px-3.5 py-3 bg-[#FBF9F5] border border-[#D4C8B8] rounded-sm text-sm text-[#29241F] placeholder:text-[#5C5349]/60 focus:border-[#9B7545] transition-colors"
              />
            </div>

            <div className="pt-1">
              <label className="flex items-start gap-3 cursor-pointer text-sm text-[#5C5349] leading-relaxed">
                <input
                  type="checkbox"
                  checked={consentAccepted}
                  onChange={(e) => setConsentAccepted(e.target.checked)}
                  className="mt-1 w-4 h-4 accent-[#29241F] shrink-0"
                />
                <span>
                  I understand this is an order enquiry only (no payment is taken now) and agree to
                  my contact details being used to prepare a quotation and shipping check.
                </span>
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto px-8 py-3 bg-[#29241F] text-[#FBF9F5] text-sm font-medium rounded-sm hover:bg-[#3d362e] disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              {submitting ? 'Submitting Enquiry…' : 'Submit Order Enquiry'}
            </button>
          </form>

          {/* Item Summary */}
          <aside className="lg:col-span-5 bg-[#EEE7DC] border border-[#E2D9CB] rounded-sm p-6 space-y-5">
            <h2 className="font-display text-xl font-medium text-[#29241F]">
              Enquiry Summary
            </h2>
            <ul className="divide-y divide-[#D4C8B8]/70">
              {items.map(({ product, quantity }) => (
                <li key={product.id} className="py-4 first:pt-0 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#29241F] leading-snug">
                      {product.name}
                    </p>
                    <p className="text-xs text-[#5C5349] mt-0.5 tabular-nums">
                      Qty {quantity} &middot; {product.market} &middot;{' '}
                      {formatPricePair(product.priceINR * quantity, product.priceGBP * quantity, currencyDisplay)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveItem(product.id)}
                    aria-label={`Remove ${product.name}`}
                    className="text-[#5C5349] hover:text-[#29241F] p-1 cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              ))}
            </ul>

            <div className="pt-4 border-t border-[#D4C8B8] space-y-2 text-sm tabular-nums">
              <div className="flex justify-between">
                <span className="text-[#5C5349]">Indicative Items Total (INR)</span>
                <span className="font-medium text-[#29241F]">{formatINR(subtotalINR)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5C5349]">Indicative Items Total (GBP)</span>
                <span className="font-medium text-[#29241F]">{formatGBP(subtotalGBP)}</span>
              </div>
              <div className="flex justify-between text-xs text-[#5C5349] pt-1">
                <span>Shipping &amp; Import Duties</span>
                <span>Confirmed on quotation</span>
              </div>
            </div>
          </aside>
        </div>
      )}
    </section>
  );
}

interface ConfirmationViewProps {
  enquiry: OrderEnquiry;
  onReturnHome: () => void;
  onContinueShopping: () => void;
}

export function EnquiryConfirmationView({
  enquiry,
  onReturnHome,
  onContinueShopping,
}: ConfirmationViewProps) {
  return (
    <section className="max-w-[820px] mx-auto px-5 md:px-8 py-14 md:py-20">
      <div className="bg-[#EEE7DC] border border-[#E2D9CB] rounded-sm p-8 md:p-10 space-y-8">
        <div className="space-y-3">
          <CheckCircle2 className="w-9 h-9 text-[#7D5C34] stroke-[1.5]" aria-hidden="true" />
          <h1 className="font-display text-3xl md:text-4xl font-medium text-[#29241F]">
            Order Enquiry Received
          </h1>
          <p className="text-[15px] text-[#5C5349] leading-relaxed">
            Thank you, {enquiry.customerName}. Your request has been recorded with reference number{' '}
            <strong className="text-[#29241F] font-semibold tabular-nums">{enquiry.id}</strong>.
            No payment has been taken.
          </p>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-3 gap-5 py-6 border-y border-[#D4C8B8] text-sm">
          <div>
            <dt className="text-xs text-[#5C5349] mb-1">Reference Number</dt>
            <dd className="font-semibold text-[#29241F] tabular-nums">{enquiry.id}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#5C5349] mb-1">Date Submitted</dt>
            <dd className="text-[#29241F]">{formatDate(enquiry.createdAt)}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#5C5349] mb-1">Destination</dt>
            <dd className="text-[#29241F]">{enquiry.destinationCountry}</dd>
          </div>
        </dl>

        <div className="space-y-3">
          <h2 className="text-xs font-semibold tracking-wide text-[#5C5349] font-sans">
            Items Requested
          </h2>
          <ul className="divide-y divide-[#D4C8B8]/70 text-sm">
            {enquiry.items.map((item) => (
              <li key={item.productId} className="py-3 flex items-center justify-between gap-4">
                <span>
                  <span className="font-medium text-[#29241F]">{item.quantity}&times;</span>{' '}
                  {item.name}{' '}
                  <span className="text-xs text-[#5C5349]">({item.market})</span>
                </span>
                <span className="tabular-nums text-[#29241F] whitespace-nowrap">
                  {formatINR(item.priceINR * item.quantity)} / {formatGBP(item.priceGBP * item.quantity)}
                </span>
              </li>
            ))}
          </ul>
          <div className="pt-3 border-t border-[#D4C8B8] flex justify-between text-sm font-medium tabular-nums">
            <span>Indicative Total (Excl. shipping &amp; duties)</span>
            <span>
              {formatINR(enquiry.estimatedTotalINR)} / {formatGBP(enquiry.estimatedTotalGBP)}
            </span>
          </div>
        </div>

        <p className="text-xs text-[#5C5349] leading-relaxed">
          Please keep your reference number ({enquiry.id}) for correspondence. Our team reviews
          route eligibility, stock, courier costs, and any applicable duties before offering a final
          order confirmation.
        </p>

        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="button"
            onClick={onContinueShopping}
            className="px-6 py-2.5 bg-[#29241F] text-[#FBF9F5] text-sm font-medium rounded-sm hover:bg-[#3d362e] cursor-pointer transition-colors"
          >
            Browse More Pieces
          </button>
          <button
            type="button"
            onClick={onReturnHome}
            className="px-6 py-2.5 border border-[#29241F] text-[#29241F] text-sm font-medium rounded-sm hover:bg-[#FBF9F5] cursor-pointer transition-colors"
          >
            Return Home
          </button>
        </div>
      </div>
    </section>
  );
}
