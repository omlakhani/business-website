export type WholesaleMode = 'SHOW' | 'CONTACT';
export type YesNo = 'YES' | 'NO';

export interface Product {
  id?: string;
  name: string;             // "Product Name"
  brand: string;            // "Brand"
  category: string;         // "Category"
  subcategory: string;      // "Subcategory"
  packSize: string;         // "Pack Size"
  unit: string;             // "Unit"
  retailPrice: number;      // "Retail Price"
  wholesaleMode: WholesaleMode; // "Wholesale Mode"
  wholesalePrice: number | null; // "Wholesale Price"
  available: YesNo;         // "Available"
  featured: YesNo;          // "Featured"
  public: YesNo;            // "Public"
}

export interface Brand {
  name: string;
  categoryHint?: string;
}

export interface Category {
  name: string;
  description?: string;
}

export interface Outlet {
  name: string;
  location: string;
  phone: string;
  whatsapp: string;
  mapsUrl: string;
  displayPhone: string;
}

export interface BusinessInfo {
  outlets: Outlet[];
  openingHours: string;
  approvedBrands: string[];
  approvedCategories: string[];
}

export interface PublishedSnapshot {
  version: string;
  publishedAt: string;
  products: Product[];
  brands: string[];
  categories: string[];
  businessInfo: BusinessInfo;
}

export interface SyncLogEntry {
  id: string;
  timestamp: string;
  status: 'SUCCESS' | 'FAILED';
  productCount: number;
  availableCount: number;
  errors?: string[];
  details?: string;
}
