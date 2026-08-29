'use client';

import { useState, useEffect } from 'react';
import { Product, BusinessInfo } from '@/types';
import { INITIAL_SNAPSHOT } from '@/data/mockSnapshot';

interface PublicDataState {
  products: Product[];
  brands: string[];
  categories: string[];
  businessInfo: BusinessInfo;
  publishedAt: string;
  version: string;
  loading: boolean;
  error: string | null;
}

export function usePublicData(): PublicDataState {
  const [data, setData] = useState<PublicDataState>({
    products: INITIAL_SNAPSHOT.products.filter((p) => p.public === 'YES'),
    brands: INITIAL_SNAPSHOT.brands,
    categories: INITIAL_SNAPSHOT.categories,
    businessInfo: INITIAL_SNAPSHOT.businessInfo,
    publishedAt: INITIAL_SNAPSHOT.publishedAt,
    version: INITIAL_SNAPSHOT.version,
    loading: true,
    error: null,
  });

  useEffect(() => {
    let isMounted = true;

    async function fetchPublishedData() {
      try {
        const res = await fetch('/api/public/data', { cache: 'no-store' });
        if (!res.ok) {
          throw new Error(`Failed to fetch public data: ${res.status}`);
        }
        const json = await res.json();
        if (json.success && isMounted) {
          setData({
            products: json.products || [],
            brands: json.brands || INITIAL_SNAPSHOT.brands,
            categories: json.categories || INITIAL_SNAPSHOT.categories,
            businessInfo: json.businessInfo || INITIAL_SNAPSHOT.businessInfo,
            publishedAt: json.publishedAt || INITIAL_SNAPSHOT.publishedAt,
            version: json.version || INITIAL_SNAPSHOT.version,
            loading: false,
            error: null,
          });
        }
      } catch (err: any) {
        if (isMounted) {
          setData((prev) => ({
            ...prev,
            loading: false,
            error: err.message || 'Error loading live catalogue',
          }));
        }
      }
    }

    fetchPublishedData();

    return () => {
      isMounted = false;
    };
  }, []);

  return data;
}
