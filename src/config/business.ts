import { BusinessInfo, Outlet } from '@/types';

export const OUTLETS: Outlet[] = [
  {
    name: 'Jai Ambe Traders',
    location: 'Lokmat Square, Nagpur',
    phone: '+919422110944',
    displayPhone: '+91 9422110944',
    whatsapp: '919422110944',
    mapsUrl: 'https://maps.app.goo.gl/mdC4c7T6yA7mRPhE7',
  },
  {
    name: 'Jai Bhawani Agencies',
    location: 'Control Wadi, Nagpur',
    phone: '+919579821712',
    displayPhone: '+91 9579821712',
    whatsapp: '919579821712',
    mapsUrl: 'https://maps.app.goo.gl/AS4FSqZ4rWi773KY9',
  },
];

export const APPROVED_CATEGORIES = [
  'Lubricants',
  '2 Wheeler Tyres',
  'Tyre Tubes',
] as const;

export const APPROVED_BRANDS = [
  'Castrol',
  'MAK',
  'Gulf',
  'TVS',
  'MRF',
  'JK Tyre',
  'Apollo',
  'CEAT',
] as const;

export const OPENING_HOURS = '10:00 AM – 5:00 PM';

export const BUSINESS_CONFIG: BusinessInfo = {
  outlets: OUTLETS,
  openingHours: OPENING_HOURS,
  approvedBrands: [...APPROVED_BRANDS],
  approvedCategories: [...APPROVED_CATEGORIES],
};

export const ADMIN_EMAIL = 'omtechnicalworks@gmail.com';
