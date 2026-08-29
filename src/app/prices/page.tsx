'use client';

import { useState, useMemo, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { usePublicData } from '@/hooks/usePublicData';
import { OUTLETS } from '@/config/business';
import { 
  filterAndSearchProducts, 
  formatCurrencyINR, 
  createWhatsAppWholesaleUrl 
} from '@/utils/searchAndFilter';
import { 
  Search, 
  MessageCircle, 
  CheckCircle, 
  XCircle, 
  Sparkles, 
  Tag,
  RotateCcw,
  SlidersHorizontal,
  RefreshCw
} from 'lucide-react';

function PricesContent() {
  const { products, brands, categories, loading } = usePublicData();
  const searchParams = useSearchParams();
  const initialCategoryParam = searchParams.get('category') || 'ALL';
  const initialBrandParam = searchParams.get('brand') || 'ALL';

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategoryParam);
  const [selectedBrand, setSelectedBrand] = useState<string>(initialBrandParam);
  const [selectedAvailability, setSelectedAvailability] = useState<'ALL' | 'AVAILABLE' | 'UNAVAILABLE'>('ALL');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'name'>('featured');

  useEffect(() => {
    const cat = searchParams.get('category');
    const br = searchParams.get('brand');
    if (cat) setSelectedCategory(cat);
    if (br) setSelectedBrand(br);
  }, [searchParams]);

  const categoryOptions = useMemo(() => {
    return ['ALL', ...categories];
  }, [categories]);

  const brandOptions = useMemo(() => {
    return ['ALL', ...brands];
  }, [brands]);

  // Filter & Search Logic with deterministic utility
  const filteredProducts = useMemo(() => {
    const list = filterAndSearchProducts(products, {
      searchQuery,
      category: selectedCategory,
      brand: selectedBrand,
      availability: selectedAvailability,
      requirePublic: true,
    });

    // Sorting
    list.sort((a, b) => {
      if (sortBy === 'featured') {
        if (a.featured === 'YES' && b.featured !== 'YES') return -1;
        if (b.featured === 'YES' && a.featured !== 'YES') return 1;
        return a.name.localeCompare(b.name);
      }
      if (sortBy === 'price-asc') return a.retailPrice - b.retailPrice;
      if (sortBy === 'price-desc') return b.retailPrice - a.retailPrice;
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      return 0;
    });

    return list;
  }, [products, selectedCategory, selectedBrand, selectedAvailability, searchQuery, sortBy]);

  const isFiltered = selectedCategory !== 'ALL' || selectedBrand !== 'ALL' || selectedAvailability !== 'ALL' || searchQuery.trim().length > 0;

  const handleResetFilters = () => {
    setSelectedCategory('ALL');
    setSelectedBrand('ALL');
    setSelectedAvailability('ALL');
    setSearchQuery('');
  };

  return (
    <div className="container animate-fade-in" style={{ paddingTop: '1.5rem' }}>
      {/* Page Header */}
      <div style={{ marginBottom: '1.5rem', textAlign: 'center' }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.35rem',
          backgroundColor: 'var(--accent-light)',
          color: 'var(--accent-text)',
          padding: '0.25rem 0.75rem',
          borderRadius: '9999px',
          fontSize: '0.8rem',
          fontWeight: 700,
          marginBottom: '0.5rem',
        }}>
          <Tag size={14} /> OFFICIAL PRICE CATALOGUE
        </div>
        <h1 style={{ fontSize: 'clamp(1.5rem, 4.5vw, 2.1rem)', fontWeight: 900, color: 'var(--primary)', marginBottom: '0.25rem' }}>
          Latest Product Rates
        </h1>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', maxWidth: '600px', margin: '0 auto' }}>
          Verified retail & wholesale prices. Identical rates at Lokmat Square & Control Wadi outlets.
        </p>
      </div>

      {/* Search Input */}
      <div style={{ position: 'relative', marginBottom: '1.25rem' }}>
        <div style={{
          position: 'absolute',
          left: '1rem',
          top: '50%',
          transform: 'translateY(-50%)',
          color: 'var(--text-muted)',
          pointerEvents: 'none',
          display: 'flex',
          alignItems: 'center',
        }}>
          <Search size={20} />
        </div>
        <input
          type="text"
          id="product-search-input"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search Castrol, MRF, 1 L, 3.00-17, 90/90-18, Tube, Activ 4T..."
          style={{
            width: '100%',
            height: '52px',
            paddingLeft: '3rem',
            paddingRight: searchQuery ? '4.5rem' : '1rem',
            borderRadius: 'var(--radius-lg)',
            border: '2px solid var(--border-color)',
            backgroundColor: 'var(--bg-card)',
            color: 'var(--text-main)',
            fontWeight: 500,
            outline: 'none',
            boxShadow: 'var(--shadow-sm)',
            transition: 'border-color 0.2s',
          }}
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            style={{
              position: 'absolute',
              right: '0.75rem',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-muted)',
              fontSize: '0.8rem',
              fontWeight: 700,
              padding: '0.35rem 0.6rem',
              backgroundColor: 'var(--bg-card-muted)',
              borderRadius: 'var(--radius-sm)',
            }}
          >
            Clear
          </button>
        )}
      </div>

      {/* Filter Toolbar */}
      <div className="card" style={{ marginBottom: '1.5rem', padding: '1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.75rem', color: 'var(--primary)', fontWeight: 700, fontSize: '0.9rem' }}>
          <SlidersHorizontal size={16} /> Filter & Sort
        </div>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
          gap: '0.75rem',
        }}>
          {/* Category Dropdown */}
          <div>
            <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: '0.35rem', textTransform: 'uppercase' }}>
              Category
            </label>
            <select
              id="category-filter-select"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              style={{
                width: '100%',
                height: '42px',
                padding: '0 0.75rem',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-color)',
                backgroundColor: 'var(--bg-main)',
                color: 'var(--text-main)',
                fontWeight: 600,
              }}
            >
              {categoryOptions.map((c) => (
                <option key={c} value={c}>{c === 'ALL' ? 'All Categories' : c}</option>
              ))}
            </select>
          </div>

          {/* Brand Dropdown */}
          <div>
            <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: '0.35rem', textTransform: 'uppercase' }}>
              Brand
            </label>
            <select
              id="brand-filter-select"
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
              style={{
                width: '100%',
                height: '42px',
                padding: '0 0.75rem',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-color)',
                backgroundColor: 'var(--bg-main)',
                color: 'var(--text-main)',
                fontWeight: 600,
              }}
            >
              {brandOptions.map((b) => (
                <option key={b} value={b}>{b === 'ALL' ? 'All Brands' : b}</option>
              ))}
            </select>
          </div>

          {/* Availability Dropdown */}
          <div>
            <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: '0.35rem', textTransform: 'uppercase' }}>
              Stock Status
            </label>
            <select
              id="availability-filter-select"
              value={selectedAvailability}
              onChange={(e: any) => setSelectedAvailability(e.target.value)}
              style={{
                width: '100%',
                height: '42px',
                padding: '0 0.75rem',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-color)',
                backgroundColor: 'var(--bg-main)',
                color: 'var(--text-main)',
                fontWeight: 600,
              }}
            >
              <option value="ALL">All Stock</option>
              <option value="AVAILABLE">In Stock Only</option>
              <option value="UNAVAILABLE">Out of Stock</option>
            </select>
          </div>

          {/* Sort Dropdown */}
          <div>
            <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: '0.35rem', textTransform: 'uppercase' }}>
              Sort Order
            </label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e: any) => setSortBy(e.target.value)}
              style={{
                width: '100%',
                height: '42px',
                padding: '0 0.75rem',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-color)',
                backgroundColor: 'var(--bg-main)',
                color: 'var(--text-main)',
                fontWeight: 600,
              }}
            >
              <option value="featured">Featured First</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="name">Product Name (A-Z)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results Count & Reset Action */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
        <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 600 }}>
          Showing <strong>{filteredProducts.length}</strong> product{filteredProducts.length === 1 ? '' : 's'}
        </span>
        {isFiltered && (
          <button
            onClick={handleResetFilters}
            className="btn btn-outline"
            style={{ fontSize: '0.8rem', padding: '0.35rem 0.75rem', minHeight: 'auto', gap: '0.3rem' }}
          >
            <RotateCcw size={14} /> Reset Filters
          </button>
        )}
      </div>

      {/* Product List Grid */}
      {filteredProducts.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3.5rem 1.5rem', color: 'var(--text-muted)' }}>
          <p style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--primary)' }}>
            No products match your search or filter selection.
          </p>
          <p style={{ fontSize: '0.9rem', marginBottom: '1.5rem' }}>
            Try checking for different spelling, tyre dimensions, or clearing your active filters.
          </p>
          <button
            onClick={handleResetFilters}
            className="btn btn-accent"
          >
            <RotateCcw size={16} /> Show All Products
          </button>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
          gap: '1.25rem',
        }}>
          {filteredProducts.map((p, idx) => (
            <div
              key={`${p.brand}-${p.name}-${p.packSize}-${idx}`}
              className="card"
              style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                borderLeft: p.featured === 'YES' ? '5px solid var(--accent)' : '1px solid var(--border-color)',
                boxShadow: p.featured === 'YES' ? 'var(--shadow-md)' : 'var(--shadow-sm)',
                position: 'relative',
              }}
            >
              {/* Product Header */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.6rem' }}>
                  <span className="badge badge-brand">{p.brand}</span>
                  <div style={{ display: 'flex', gap: '0.4rem' }}>
                    {p.featured === 'YES' && (
                      <span className="badge badge-accent">
                        <Sparkles size={12} /> Featured
                      </span>
                    )}
                    {p.available === 'YES' ? (
                      <span className="badge badge-success">
                        <CheckCircle size={12} /> In Stock
                      </span>
                    ) : (
                      <span className="badge badge-danger">
                        <XCircle size={12} /> Out of Stock
                      </span>
                    )}
                  </div>
                </div>

                <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '0.25rem', lineHeight: 1.3 }}>
                  {p.name}
                </h3>

                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
                  {p.category} &bull; {p.subcategory}
                </div>

                {/* Pack / Tyre Size Highlight */}
                <div style={{
                  display: 'inline-block',
                  backgroundColor: 'var(--bg-card-muted)',
                  padding: '0.3rem 0.65rem',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  color: 'var(--primary)',
                  marginBottom: '1rem',
                  border: '1px solid #cbd5e1',
                }}>
                  Pack / Size: {p.packSize} {p.unit}
                </div>
              </div>

              {/* Price Details & Action */}
              <div style={{
                borderTop: '1px solid var(--border-color)',
                paddingTop: '0.85rem',
                marginTop: '0.5rem',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '0.6rem' }}>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', fontWeight: 700, textTransform: 'uppercase' }}>
                      Retail Price
                    </span>
                    <span style={{ fontSize: '1.4rem', fontWeight: 900, color: 'var(--primary)' }}>
                      {formatCurrencyINR(p.retailPrice)}
                    </span>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', fontWeight: 700, textTransform: 'uppercase' }}>
                      Wholesale Price
                    </span>
                    {p.wholesaleMode === 'SHOW' && p.wholesalePrice !== null ? (
                      <span style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--accent)' }}>
                        {formatCurrencyINR(p.wholesalePrice)}
                      </span>
                    ) : (
                      <a
                        href={createWhatsAppWholesaleUrl(OUTLETS[0].whatsapp, p)}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          fontSize: '0.85rem',
                          fontWeight: 700,
                          color: 'var(--whatsapp-color)',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.25rem',
                          textDecoration: 'underline',
                        }}
                      >
                        <MessageCircle size={14} /> Contact us
                      </a>
                    )}
                  </div>
                </div>

                {/* WhatsApp Quick Enquiry Button */}
                <a
                  href={createWhatsAppWholesaleUrl(OUTLETS[0].whatsapp, p)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline"
                  style={{
                    width: '100%',
                    fontSize: '0.85rem',
                    padding: '0.55rem',
                    minHeight: '38px',
                    borderColor: 'var(--whatsapp-color)',
                    color: '#047857',
                    backgroundColor: '#f0fdf4',
                    fontWeight: 700,
                  }}
                >
                  <MessageCircle size={16} color="var(--whatsapp-color)" /> Enquire Wholesale on WhatsApp
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function PricesPage() {
  return (
    <Suspense fallback={
      <div className="container" style={{ paddingTop: '2rem', textAlign: 'center' }}>
        <p style={{ color: 'var(--text-muted)' }}>Loading price catalogue...</p>
      </div>
    }>
      <PricesContent />
    </Suspense>
  );
}
