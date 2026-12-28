import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { AppView } from '../types';

interface InfoPageProps {
  onNavigate: (view: AppView) => void;
}

export function AboutPage({ onNavigate }: InfoPageProps) {
  return (
    <article className="max-w-[920px] mx-auto px-5 md:px-8 py-14 md:py-20 space-y-12">
      <header className="space-y-4">
        <p className="text-xs tracking-wide text-[#5C5349]">About Cultural Bridge Global</p>
        <h1 className="font-display text-4xl md:text-5xl font-medium text-[#29241F] leading-tight">
          Traditions Connected. Cultures Celebrated.
        </h1>
        <p className="text-base md:text-lg text-[#5C5349] leading-relaxed max-w-2xl">
          Cultural Bridge Global brings together traditional clothing, occasion jewellery, wedding
          gifting, and British heritage wear across India and the United Kingdom.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 pt-8 border-t border-[#E2D9CB]">
        <div className="space-y-3">
          <h2 className="font-display text-2xl font-medium text-[#29241F]">Our Approach</h2>
          <p className="text-sm md:text-[15px] text-[#5C5349] leading-relaxed">
            Every listing clearly displays its market of origin, indicative pricing in both Indian
            Rupees (INR) and British Pounds (GBP), material notes, and whether a gifting item is
            non-food decorative packaging or ceremonial decor.
          </p>
        </div>
        <div className="space-y-3">
          <h2 className="font-display text-2xl font-medium text-[#29241F]">
            Transparency First
          </h2>
          <p className="text-sm md:text-[15px] text-[#5C5349] leading-relaxed">
            We describe products honestly and avoid claiming handmade or ethically certified status
            unless verified directly with the supplying seller. In this initial release, customers
            submit order enquiries so shipping eligibility and duties can be confirmed carefully
            before purchase.
          </p>
        </div>
      </div>

      <div className="bg-[#EEE7DC] border border-[#E2D9CB] rounded-sm p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h2 className="font-display text-2xl font-medium text-[#29241F] mb-1">
            Explore the Current Collection
          </h2>
          <p className="text-sm text-[#5C5349]">
            Browse curated India and UK pieces with clear origin and pricing details.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('shop')}
          className="px-6 py-2.5 bg-[#29241F] text-[#FBF9F5] text-sm font-medium rounded-sm hover:bg-[#3d362e] cursor-pointer whitespace-nowrap shrink-0 transition-colors"
        >
          View Catalogue
        </button>
      </div>
    </article>
  );
}

export function ShippingPage({ onNavigate }: InfoPageProps) {
  return (
    <article className="max-w-[920px] mx-auto px-5 md:px-8 py-14 md:py-20 space-y-10">
      <header className="space-y-4">
        <p className="text-xs tracking-wide text-[#5C5349]">Cross-Border Information</p>
        <h1 className="font-display text-4xl font-medium text-[#29241F]">
          Shipping &amp; Customs
        </h1>
        <p className="text-[15px] text-[#5C5349] leading-relaxed max-w-2xl">
          Because goods travel between India and the United Kingdom, every order enquiry is checked
          for route eligibility, courier quotes, and destination import rules before any payment is
          requested.
        </p>
      </header>

      <div className="divide-y divide-[#E2D9CB] border-y border-[#E2D9CB]">
        <section className="py-7 space-y-2.5">
          <h2 className="font-display text-2xl font-medium text-[#29241F]">
            Indicative Duties &amp; Taxes
          </h2>
          <p className="text-sm md:text-[15px] text-[#5C5349] leading-relaxed">
            This prototype does not calculate live exchange rates, courier charges, VAT, GST, or
            customs duties automatically. A final breakdown of currency, shipping cost, taxes,
            delivery estimate, and cancellation terms is confirmed in writing before payment.
          </p>
        </section>

        <section className="py-7 space-y-2.5">
          <h2 className="font-display text-2xl font-medium text-[#29241F]">
            Decorative Laddoo Packaging vs. Edible Sweets
          </h2>
          <p className="text-sm md:text-[15px] text-[#5C5349] leading-relaxed">
            All laddoo boxes currently listed in the sample catalogue are{' '}
            <strong className="text-[#29241F] font-medium">
              empty, non-food decorative packaging
            </strong>
            . If edible sweets are introduced in a later phase, they will require separate product
            listings, verified ingredient and allergen declarations, shelf-life labelling, food
            business registration, and destination-country import checks before cross-border orders
            are accepted.
          </p>
        </section>

        <section className="py-7 space-y-2.5">
          <h2 className="font-display text-2xl font-medium text-[#29241F]">
            Route &amp; Seller Verification
          </h2>
          <p className="text-sm md:text-[15px] text-[#5C5349] leading-relaxed">
            Prior to public launch, final seller identities, warehouse locations, restricted goods
            lists, packaging standards, and return addresses are verified for both India-to-UK and
            UK-to-India routes.
          </p>
        </section>
      </div>

      <div>
        <button
          type="button"
          onClick={() => onNavigate('contact')}
          className="text-sm font-medium text-[#7D5C34] underline underline-offset-4 hover:text-[#29241F] cursor-pointer"
        >
          Have a specific destination question? Contact us
        </button>
      </div>
    </article>
  );
}

const FAQ_ITEMS = [
  {
    q: 'Does submitting an order enquiry charge my card?',
    a: 'No. In this initial release, Cultural Bridge Global collects order enquiries only. No live payment processing is active on the website.',
  },
  {
    q: 'Are the prices shown in INR and GBP converted live?',
    a: 'No. Each product stores indicative INR and GBP fields managed by the store administrator. Final payable currency and total are confirmed in your written quotation.',
  },
  {
    q: 'Do the decorative laddoo boxes contain sweets?',
    a: 'No. The Royal Arch Decorative Laddoo Box is empty non-food packaging designed for gifting or keepsakes. Edible food items are not shipped in this prototype phase.',
  },
  {
    q: 'How do I check the status of my enquiry?',
    a: 'Keep the reference number shown after submitting your enquiry (for example, CBG-2026-1002). Our team uses this number to track your quotation and fulfilment progress.',
  },
  {
    q: 'Will I know about customs and import duties before paying?',
    a: 'Yes. We do not promise delivery or quote duties until verified for your exact destination route and product category.',
  },
];

export function FaqPage() {
  const [openIndex, setOpenIndex] = useState<number>(0);

  return (
    <article className="max-w-[820px] mx-auto px-5 md:px-8 py-14 md:py-20 space-y-10">
      <header className="space-y-3">
        <p className="text-xs tracking-wide text-[#5C5349]">Support</p>
        <h1 className="font-display text-4xl font-medium text-[#29241F]">
          Frequently Asked Questions
        </h1>
      </header>

      <div className="divide-y divide-[#E2D9CB] border-y border-[#E2D9CB]">
        {FAQ_ITEMS.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div key={item.q}>
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                aria-expanded={isOpen}
                className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer group"
              >
                <span className="font-display text-lg text-[#29241F] group-hover:text-[#7D5C34] transition-colors">
                  {item.q}
                </span>
                <ChevronDown
                  className={`w-5 h-5 text-[#5C5349] shrink-0 transition-transform duration-200 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
              {isOpen && (
                <p className="pb-5 text-sm md:text-[15px] text-[#5C5349] leading-relaxed max-w-2xl">
                  {item.a}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </article>
  );
}

export function PrivacyReturnsPage() {
  return (
    <article className="max-w-[860px] mx-auto px-5 md:px-8 py-14 md:py-20 space-y-10">
      <header className="space-y-3">
        <p className="text-xs tracking-wide text-[#5C5349]">Policies</p>
        <h1 className="font-display text-4xl font-medium text-[#29241F]">
          Privacy, Terms &amp; Returns
        </h1>
      </header>

      <div className="space-y-8 text-sm md:text-[15px] text-[#5C5349] leading-relaxed">
        <section className="space-y-2 pb-8 border-b border-[#E2D9CB]">
          <h2 className="font-display text-2xl font-medium text-[#29241F]">Data Minimisation</h2>
          <p>
            When submitting an order enquiry, we collect only the information needed to review and
            reply to your request: your name, email address, destination country, delivery address,
            selected items, and any optional note you provide.
          </p>
        </section>

        <section className="space-y-2 pb-8 border-b border-[#E2D9CB]">
          <h2 className="font-display text-2xl font-medium text-[#29241F]">
            Retention &amp; Prototype Notice
          </h2>
          <p>
            This MVP prototype stores sample catalogue records and enquiries in local JSON files for
            demonstration and testing. Before accepting live customer orders, production database
            storage, automated backups, formal privacy notices, and retention schedules will be
            completed.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-medium text-[#29241F]">Returns &amp; Refunds</h2>
          <p>
            Final returns addresses, cancellation windows, and refund eligibility depend on the
            originating market (India or United Kingdom) and item type (for example, bespoke or
            occasionwear vs. decorative gifting). Written return terms will be supplied with every
            confirmed quotation prior to payment.
          </p>
        </section>
      </div>
    </article>
  );
}

export function ContactPage({ onNavigate }: InfoPageProps) {
  return (
    <article className="max-w-[820px] mx-auto px-5 md:px-8 py-14 md:py-20 space-y-10">
      <header className="space-y-3">
        <p className="text-xs tracking-wide text-[#5C5349]">Get in Touch</p>
        <h1 className="font-display text-4xl font-medium text-[#29241F]">Contact</h1>
        <p className="text-[15px] text-[#5C5349] leading-relaxed max-w-2xl">
          For order requests, wedding gifting quantities, or general enquiries between India and the
          United Kingdom, add pieces to your bag to generate a tracked enquiry reference number.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 py-8 border-y border-[#E2D9CB] text-sm">
        <div className="space-y-2">
          <h2 className="font-display text-xl font-medium text-[#29241F]">India Desk</h2>
          <p className="text-[#5C5349] leading-relaxed">
            New Delhi &amp; Jaipur partner coordination.
            <br />
            Official support email to be confirmed before public launch.
          </p>
        </div>
        <div className="space-y-2">
          <h2 className="font-display text-xl font-medium text-[#29241F]">United Kingdom Desk</h2>
          <p className="text-[#5C5349] leading-relaxed">
            London &amp; Yorkshire dispatch coordination.
            <br />
            Official warehouse &amp; returns address to be confirmed before public launch.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => onNavigate('shop')}
          className="px-6 py-2.5 bg-[#29241F] text-[#FBF9F5] text-sm font-medium rounded-sm hover:bg-[#3d362e] cursor-pointer transition-colors"
        >
          Browse Collection
        </button>
        <button
          type="button"
          onClick={() => onNavigate('enquiry')}
          className="px-6 py-2.5 border border-[#29241F] text-[#29241F] text-sm font-medium rounded-sm hover:bg-[#EEE7DC] cursor-pointer transition-colors"
        >
          Open Enquiry Form
        </button>
      </div>
    </article>
  );
}
