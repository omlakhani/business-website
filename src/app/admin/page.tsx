'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { INITIAL_SNAPSHOT } from '@/data/mockSnapshot';
import { ADMIN_EMAIL } from '@/config/business';
import { Product, SyncLogEntry } from '@/types';
import { formatCurrencyINR } from '@/utils/searchAndFilter';
import { 
  RefreshCw, 
  CheckCircle, 
  AlertTriangle, 
  Shield, 
  LogOut, 
  Search, 
  ExternalLink, 
  History, 
  AlertCircle,
  FileSpreadsheet,
  CheckCircle2,
  XCircle,
  Sparkles
} from 'lucide-react';

interface ValidationErrorItem {
  row: number;
  field: string;
  message: string;
  value?: any;
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>(INITIAL_SNAPSHOT.products);
  const [publishedAt, setPublishedAt] = useState<string>(INITIAL_SNAPSHOT.publishedAt);
  const [syncHistory, setSyncHistory] = useState<SyncLogEntry[]>([]);
  const [syncing, setSyncing] = useState(false);
  const [syncFeedback, setSyncFeedback] = useState<{
    status: 'IDLE' | 'SUCCESS' | 'ERROR';
    message: string;
    errors?: ValidationErrorItem[];
  }>({
    status: 'IDLE',
    message: '',
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'products' | 'history'>('products');

  // Load published data & sync history on mount
  useEffect(() => {
    async function loadData() {
      try {
        const resData = await fetch('/api/public/data');
        if (resData.ok) {
          const json = await resData.json();
          if (json.products) {
            setProducts(json.products);
            setPublishedAt(json.publishedAt);
          }
        }
      } catch (err) {
        // Fallback to initial
      }

      try {
        const resHist = await fetch('/api/admin/history');
        if (resHist.ok) {
          const jsonHist = await resHist.json();
          if (jsonHist.history) {
            setSyncHistory(jsonHist.history);
          }
        }
      } catch (err) {
        // Non-blocking history load
      }
    }

    loadData();
  }, []);

  const totalProducts = products.length;
  const inStockProducts = products.filter((p) => p.available === 'YES').length;
  const outOfStockProducts = products.filter((p) => p.available === 'NO').length;
  const featuredProducts = products.filter((p) => p.featured === 'YES').length;

  const handleSyncAndPublish = async () => {
    setSyncing(true);
    setSyncFeedback({ status: 'IDLE', message: '' });

    try {
      const res = await fetch('/api/admin/sync', { method: 'POST' });
      const data = await res.json();

      if (res.ok && data.success) {
        setSyncFeedback({
          status: 'SUCCESS',
          message: `Sync & Publish successful! Published ${data.productCount} verified products.`,
        });
        setPublishedAt(data.publishedAt);

        // Refresh public products
        const resData = await fetch('/api/public/data');
        if (resData.ok) {
          const json = await resData.json();
          if (json.products) setProducts(json.products);
        }

        // Refresh history
        const resHist = await fetch('/api/admin/history');
        if (resHist.ok) {
          const jsonHist = await resHist.json();
          if (jsonHist.history) setSyncHistory(jsonHist.history);
        }
      } else if (res.status === 422 && data.validationErrors) {
        setSyncFeedback({
          status: 'ERROR',
          message: 'Google Sheet validation failed. The previous published dataset remains active.',
          errors: data.validationErrors,
        });
      } else {
        setSyncFeedback({
          status: 'ERROR',
          message: data.error || data.details || 'Sync & Publish failed.',
        });
      }
    } catch (err: any) {
      setSyncFeedback({
        status: 'ERROR',
        message: err.message || 'Network error occurred during sync.',
      });
    } finally {
      setSyncing(false);
    }
  };

  const handleSignOut = () => {
    sessionStorage.removeItem('admin_auth_active');
    router.push('/admin/login');
  };

  const filteredProducts = products.filter((p) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase().trim();
    return (
      p.name.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.packSize.toLowerCase().includes(q)
    );
  });

  return (
    <div className="container animate-fade-in" style={{ paddingTop: '1.5rem' }}>
      {/* Top Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1rem',
        marginBottom: '1.5rem',
        paddingBottom: '1rem',
        borderBottom: '1px solid var(--border-color)',
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
            <span className="badge badge-accent">Admin Dashboard</span>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{ADMIN_EMAIL}</span>
          </div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary)' }}>
            Jai Ambe & Jai Bhawani Admin
          </h1>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button
            onClick={handleSyncAndPublish}
            disabled={syncing}
            id="sync-publish-btn"
            className="btn btn-accent"
            style={{ fontWeight: 800 }}
          >
            <RefreshCw size={18} className={syncing ? 'animate-spin' : ''} />
            {syncing ? 'Validating & Publishing...' : 'SYNC & PUBLISH'}
          </button>

          <button
            onClick={handleSignOut}
            className="btn btn-outline"
            style={{ padding: '0.6rem 1rem' }}
          >
            <LogOut size={16} /> Sign Out
          </button>
        </div>
      </div>

      {/* Sync Status Banner */}
      {syncFeedback.status !== 'IDLE' && (
        <div style={{
          padding: '1.25rem',
          borderRadius: 'var(--radius-md)',
          marginBottom: '1.5rem',
          backgroundColor: syncFeedback.status === 'SUCCESS' ? 'var(--success-bg)' : 'var(--danger-bg)',
          color: syncFeedback.status === 'SUCCESS' ? 'var(--success-text)' : 'var(--danger-text)',
          border: `1px solid ${syncFeedback.status === 'SUCCESS' ? 'var(--success-border)' : 'var(--danger-border)'}`,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: syncFeedback.errors ? '0.75rem' : 0 }}>
            {syncFeedback.status === 'SUCCESS' ? <CheckCircle size={22} /> : <AlertTriangle size={22} />}
            <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>{syncFeedback.message}</span>
          </div>

          {/* Detailed Validation Error Table if validation failed */}
          {syncFeedback.errors && syncFeedback.errors.length > 0 && (
            <div style={{ marginTop: '0.75rem', backgroundColor: '#ffffff', borderRadius: 'var(--radius-sm)', padding: '0.75rem', border: '1px solid var(--danger-border)' }}>
              <h4 style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--danger-text)', marginBottom: '0.5rem' }}>
                Validation Error Diagnostics ({syncFeedback.errors.length} error{syncFeedback.errors.length === 1 ? '' : 's'}):
              </h4>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem', color: '#1e293b' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', textAlign: 'left' }}>
                      <th style={{ padding: '0.4rem 0.6rem' }}>Sheet Row #</th>
                      <th style={{ padding: '0.4rem 0.6rem' }}>Field Name</th>
                      <th style={{ padding: '0.4rem 0.6rem' }}>Error Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    {syncFeedback.errors.map((err, i) => (
                      <tr key={i} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '0.4rem 0.6rem', fontWeight: 700 }}>Row {err.row}</td>
                        <td style={{ padding: '0.4rem 0.6rem', color: 'var(--accent-text)', fontWeight: 600 }}>{err.field}</td>
                        <td style={{ padding: '0.4rem 0.6rem' }}>{err.message}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* KPI Overview Metrics */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '1rem',
        marginBottom: '1.5rem',
      }}>
        <div className="card">
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
            Published Products
          </span>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--primary)', marginTop: '0.25rem' }}>
            {totalProducts}
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-subtle)' }}>Last Synced: {new Date(publishedAt).toLocaleString()}</span>
        </div>

        <div className="card">
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
            In Stock
          </span>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--success-text)', marginTop: '0.25rem' }}>
            {inStockProducts}
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-subtle)' }}>Available in store</span>
        </div>

        <div className="card">
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
            Out of Stock
          </span>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--danger-text)', marginTop: '0.25rem' }}>
            {outOfStockProducts}
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-subtle)' }}>Flagged as unavailable</span>
        </div>

        <div className="card">
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
            Featured
          </span>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--accent-text)', marginTop: '0.25rem' }}>
            {featuredProducts}
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-subtle)' }}>Catalogue spotlight</span>
        </div>
      </div>

      {/* Google Sheets Workflow Info Notice */}
      <div className="card" style={{
        backgroundColor: '#f8fafc',
        border: '1px solid #cbd5e1',
        marginBottom: '1.5rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1rem',
      }}>
        <div>
          <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <FileSpreadsheet size={18} color="var(--accent)" /> Google Sheets: Sole Source of Truth
          </h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
            To update products or prices, make edits in Google Sheets, then click <strong>SYNC & PUBLISH</strong>.
          </p>
        </div>
        <a
          href="https://docs.google.com/spreadsheets/d/1Wbu_tMD9h1mTs0gN8NTkjmisz3VZf_jRz_jzEWSqzC8/edit"
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-outline"
          style={{ fontSize: '0.85rem', padding: '0.5rem 0.9rem' }}
        >
          <ExternalLink size={16} /> Open Google Sheet
        </a>
      </div>

      {/* Navigation Tabs (Products vs Sync History) */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
        <button
          onClick={() => setActiveTab('products')}
          className={`btn ${activeTab === 'products' ? 'btn-primary' : 'btn-outline'}`}
          style={{ padding: '0.5rem 1.25rem', fontSize: '0.9rem' }}
        >
          Published Products ({totalProducts})
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`btn ${activeTab === 'history' ? 'btn-primary' : 'btn-outline'}`}
          style={{ padding: '0.5rem 1.25rem', fontSize: '0.9rem' }}
        >
          <History size={16} /> Sync Audit History ({syncHistory.length})
        </button>
      </div>

      {/* Tab 1: Read-Only Products Table */}
      {activeTab === 'products' && (
        <div className="card" style={{ padding: '1.25rem' }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1rem',
            marginBottom: '1rem',
          }}>
            <div>
              <h2 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--primary)' }}>
                Published Catalogue Inspection (Read-Only)
              </h2>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Direct form editing is prohibited. Edit Google Sheet and sync to publish updates.
              </span>
            </div>

            <div style={{ position: 'relative', width: '280px' }}>
              <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  width: '100%',
                  height: '38px',
                  paddingLeft: '2.25rem',
                  paddingRight: '0.75rem',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-color)',
                  fontSize: '0.85rem',
                }}
              />
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--bg-card-muted)', textAlign: 'left', borderBottom: '2px solid var(--border-color)' }}>
                  <th style={{ padding: '0.75rem' }}>Product Name</th>
                  <th style={{ padding: '0.75rem' }}>Brand</th>
                  <th style={{ padding: '0.75rem' }}>Category</th>
                  <th style={{ padding: '0.75rem' }}>Pack / Unit</th>
                  <th style={{ padding: '0.75rem' }}>Retail Price</th>
                  <th style={{ padding: '0.75rem' }}>Wholesale Mode</th>
                  <th style={{ padding: '0.75rem' }}>Wholesale Price</th>
                  <th style={{ padding: '0.75rem' }}>Available</th>
                  <th style={{ padding: '0.75rem' }}>Featured</th>
                  <th style={{ padding: '0.75rem' }}>Public</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((p, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '0.75rem', fontWeight: 700 }}>{p.name}</td>
                    <td style={{ padding: '0.75rem' }}><span className="badge badge-brand">{p.brand}</span></td>
                    <td style={{ padding: '0.75rem' }}>{p.category}</td>
                    <td style={{ padding: '0.75rem' }}>{p.packSize} {p.unit}</td>
                    <td style={{ padding: '0.75rem', fontWeight: 800 }}>{formatCurrencyINR(p.retailPrice)}</td>
                    <td style={{ padding: '0.75rem' }}>
                      <span className={`badge ${p.wholesaleMode === 'SHOW' ? 'badge-brand' : 'badge-accent'}`}>
                        {p.wholesaleMode}
                      </span>
                    </td>
                    <td style={{ padding: '0.75rem' }}>
                      {p.wholesalePrice !== null ? formatCurrencyINR(p.wholesalePrice) : '-'}
                    </td>
                    <td style={{ padding: '0.75rem' }}>
                      <span className={`badge ${p.available === 'YES' ? 'badge-success' : 'badge-danger'}`}>
                        {p.available}
                      </span>
                    </td>
                    <td style={{ padding: '0.75rem' }}>{p.featured}</td>
                    <td style={{ padding: '0.75rem' }}>{p.public}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Audit History Log Table */}
      {activeTab === 'history' && (
        <div className="card" style={{ padding: '1.25rem' }}>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '1rem' }}>
            Sync & Publication Change Log
          </h2>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--bg-card-muted)', textAlign: 'left', borderBottom: '2px solid var(--border-color)' }}>
                  <th style={{ padding: '0.75rem' }}>Timestamp</th>
                  <th style={{ padding: '0.75rem' }}>Status</th>
                  <th style={{ padding: '0.75rem' }}>Products</th>
                  <th style={{ padding: '0.75rem' }}>Details</th>
                </tr>
              </thead>
              <tbody>
                {syncHistory.map((item) => (
                  <tr key={item.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '0.75rem' }}>{new Date(item.timestamp).toLocaleString()}</td>
                    <td style={{ padding: '0.75rem' }}>
                      <span className={`badge ${item.status === 'SUCCESS' ? 'badge-success' : 'badge-danger'}`}>
                        {item.status}
                      </span>
                    </td>
                    <td style={{ padding: '0.75rem', fontWeight: 700 }}>{item.productCount}</td>
                    <td style={{ padding: '0.75rem' }}>{item.details || item.errors?.join(', ') || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
