import type { CurrencyDisplay, ProductType } from '../types';

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatGBP(amount: number): string {
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'GBP',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatPricePair(
  inr: number,
  gbp: number,
  display: CurrencyDisplay = 'BOTH',
): string {
  if (display === 'INR') return formatINR(inr);
  if (display === 'GBP') return formatGBP(gbp);
  return `${formatINR(inr)} · ${formatGBP(gbp)}`;
}

export function formatProductTypeLabel(type: ProductType): string {
  switch (type) {
    case 'non-food-packaging':
      return 'Decorative Packaging (Non-Food)';
    case 'jewellery':
      return 'Occasion Jewellery';
    case 'decor':
      return 'Ceremonial Decor & Gifting';
    case 'wearable':
    default:
      return 'Heritage Apparel';
  }
}

export function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}
