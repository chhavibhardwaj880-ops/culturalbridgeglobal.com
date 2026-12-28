import type { AppView } from '../types';

interface FooterProps {
  onNavigate: (view: AppView) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="bg-[#29241F] text-[#FBF9F5] mt-20">
      <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-14 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#FBF9F5]/15">
          <div className="md:col-span-5 space-y-4">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="font-display text-2xl font-semibold tracking-tight text-[#FBF9F5] cursor-pointer hover:text-[#EEE7DC] transition-colors"
            >
              Cultural Bridge Global
            </button>
            <p className="text-sm text-[#EEE7DC]/80 max-w-sm leading-relaxed">
              Traditions Connected. Cultures Celebrated. A curated cross-border storefront bringing
              traditional clothing, jewellery, and occasion gifting together across India and the
              United Kingdom.
            </p>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold tracking-wide text-[#EEE7DC]/70 font-sans">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm text-[#EEE7DC]/90">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('shop')}
                  className="hover:text-[#FBF9F5] cursor-pointer transition-colors"
                >
                  Shop Catalogue
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="hover:text-[#FBF9F5] cursor-pointer transition-colors"
                >
                  About Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="hover:text-[#FBF9F5] cursor-pointer transition-colors"
                >
                  Contact
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold tracking-wide text-[#EEE7DC]/70 font-sans">
              Information
            </h3>
            <ul className="space-y-2.5 text-sm text-[#EEE7DC]/90">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('shipping')}
                  className="hover:text-[#FBF9F5] cursor-pointer transition-colors"
                >
                  Shipping &amp; Customs
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('faq')}
                  className="hover:text-[#FBF9F5] cursor-pointer transition-colors"
                >
                  FAQ
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('privacy')}
                  className="hover:text-[#FBF9F5] cursor-pointer transition-colors"
                >
                  Privacy &amp; Returns
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold tracking-wide text-[#EEE7DC]/70 font-sans">
              Store Management
            </h3>
            <ul className="space-y-2.5 text-sm text-[#EEE7DC]/90">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('admin')}
                  className="hover:text-[#FBF9F5] cursor-pointer transition-colors"
                >
                  Admin Portal
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('enquiry')}
                  className="hover:text-[#FBF9F5] cursor-pointer transition-colors"
                >
                  Order Enquiry
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#EEE7DC]/65">
          <p>&copy; 2026 Cultural Bridge Global. Sample catalogue for prototype review.</p>
          <p>Enquiries only — no live payment is processed on this site.</p>
        </div>
      </div>
    </footer>
  );
}
