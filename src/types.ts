export type ProductCategory =
  | 'Traditional Clothing'
  | 'Jewellery'
  | 'Wedding Gifting'
  | 'British Heritage';

export type MarketRegion = 'India' | 'United Kingdom';

export type ProductType = 'wearable' | 'jewellery' | 'non-food-packaging' | 'decor';

export interface Product {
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

export type EnquiryStatus = 'New' | 'In Review' | 'Quoted' | 'Fulfilled' | 'Archived';

export interface EnquiryItem {
  productId: string;
  name: string;
  quantity: number;
  priceINR: number;
  priceGBP: number;
  market: MarketRegion;
  productType: ProductType;
}

export interface OrderEnquiry {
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

export interface BagItem {
  product: Product;
  quantity: number;
}

export interface AdminSummary {
  activeProducts: number;
  totalProducts: number;
  lowStockProducts: number;
  openEnquiries: number;
  totalEnquiries: number;
  indicativePipelineINR: number;
  indicativePipelineGBP: number;
}

export interface AdminSessionStatus {
  authenticated: boolean;
  configured: boolean;
  usingEnvPasscode: boolean;
}

export type CurrencyDisplay = 'BOTH' | 'INR' | 'GBP';

export type AppView =
  | 'home'
  | 'shop'
  | 'product'
  | 'enquiry'
  | 'confirmation'
  | 'about'
  | 'shipping'
  | 'faq'
  | 'privacy'
  | 'contact'
  | 'admin';

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  'Traditional Clothing',
  'Jewellery',
  'Wedding Gifting',
  'British Heritage',
];

export const ENQUIRY_STATUSES: EnquiryStatus[] = [
  'New',
  'In Review',
  'Quoted',
  'Fulfilled',
  'Archived',
];
