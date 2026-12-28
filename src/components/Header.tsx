import { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import type { AppView } from '../types';

interface HeaderProps {
  activeView: AppView;
  bagCount: number;
  onNavigate: (view: AppView) => void;
  onOpenBag: () => void;
}

const NAV_ITEMS: { label: string; view: AppView }[] = [
  { label: 'Shop', view: 'shop' },
  { label: 'Shipping', view: 'shipping' },
  { label: 'About', view: 'about' },
  { label: 'FAQ', view: 'faq' },
  { label: 'Admin', view: 'admin' },
];

export function Header({ activeView, bagCount, onNavigate, onOpenBag }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (view: AppView) => {
    setMobileMenuOpen(false);
    onNavigate(view);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FBF9F5]/95 backdrop-blur-sm border-b border-[#E2D9CB]">
      <div className="max-w-[1200px] mx-auto px-5 md:px-8 h-16 md:h-[72px] flex items-center justify-between gap-8">
        {/* Zone 1: Single text wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="font-display text-lg md:text-xl font-semibold tracking-tight text-[#29241F] whitespace-nowrap shrink-0 cursor-pointer hover:text-[#7D5C34] transition-colors"
        >
          Cultural Bridge Global
        </button>

        {/* Zone 2: 5 concise single-line text navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5C5349]"
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              activeView === item.view ||
              (item.view === 'shop' && activeView === 'product');
            return (
              <button
                key={item.view}
                type="button"
                onClick={() => handleNavClick(item.view)}
                className={`whitespace-nowrap shrink-0 cursor-pointer pb-0.5 transition-colors border-b ${
                  isActive
                    ? 'text-[#29241F] border-[#9B7545]'
                    : 'border-transparent hover:text-[#29241F] hover:border-[#E2D9CB]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenBag}
            aria-label={`Open shopping bag, ${bagCount} items`}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs md:text-sm font-medium bg-[#29241F] text-[#FBF9F5] rounded-sm hover:bg-[#3d362e] transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
          >
            <ShoppingBag className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
            <span>Bag ({bagCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 text-[#29241F] border border-[#E2D9CB] rounded-sm cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden bg-[#FBF9F5] border-t border-[#E2D9CB] px-5 py-4"
        >
          <div className="flex flex-col divide-y divide-[#E2D9CB]/60">
            <button
              type="button"
              onClick={() => handleNavClick('home')}
              className={`py-3 text-left text-sm font-medium cursor-pointer ${
                activeView === 'home' ? 'text-[#9B7545]' : 'text-[#29241F]'
              }`}
            >
              Home
            </button>
            {NAV_ITEMS.map((item) => (
              <button
                key={item.view}
                type="button"
                onClick={() => handleNavClick(item.view)}
                className={`py-3 text-left text-sm font-medium cursor-pointer ${
                  activeView === item.view ? 'text-[#9B7545]' : 'text-[#29241F]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
