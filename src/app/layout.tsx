import type { Metadata, Viewport } from 'next';
import './globals.css';
import Link from 'next/link';
import { OUTLETS, OPENING_HOURS } from '@/config/business';
import { Phone, MessageCircle, MapPin, Tag } from 'lucide-react';
import JaiAssistantWidget from '@/components/JaiAssistantWidget';

export const metadata: Metadata = {
  title: 'Jai Ambe Traders & Jai Bhawani Agencies | Automotive Lubricants & Tyres',
  description: 'Official price catalogue and enquiry platform for Jai Ambe Traders (Lokmat Square) and Jai Bhawani Agencies (Control Wadi), Nagpur. Premium lubricants, 2-wheeler tyres, and tyre tubes.',
  keywords: ['Jai Ambe Traders', 'Jai Bhawani Agencies', 'Nagpur Lubricants', '2 Wheeler Tyres Nagpur', 'Castrol Nagpur', 'MRF Nagpur', 'Tyre Tubes'],
  authors: [{ name: 'Jai Ambe Traders & Jai Bhawani Agencies' }],
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#0f172a',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        {/* Top Notification Bar */}
        <div style={{
          backgroundColor: '#0f172a',
          color: '#f8fafc',
          padding: '0.5rem 1rem',
          fontSize: '0.8rem',
          textAlign: 'center',
          fontWeight: '500',
        }}>
          <span>Nagpur Outlets: Lokmat Square & Control Wadi | Hours: {OPENING_HOURS}</span>
        </div>

        {/* Global Navigation Header */}
        <header style={{
          position: 'sticky',
          top: 0,
          zIndex: 40,
          backgroundColor: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(8px)',
          borderBottom: '1px solid var(--border-color)',
        }}>
          <div className="container" style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            height: 'var(--nav-height)',
            gap: '1rem',
          }}>
            {/* Dual Business Name Branding */}
            <Link href="/" style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--primary)', lineHeight: 1.2 }}>
                JAI AMBE TRADERS
              </span>
              <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--accent)', lineHeight: 1.2 }}>
                + JAI BHAWANI AGENCIES
              </span>
            </Link>

            {/* Navigation Actions */}
            <nav style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <Link href="/prices" className="btn btn-accent" style={{ padding: '0.5rem 0.9rem', fontSize: '0.85rem' }}>
                <Tag size={16} />
                <span>Price List</span>
              </Link>
            </nav>
          </div>
        </header>

        {/* Main Page Content */}
        <main style={{ minHeight: 'calc(100vh - 280px)', paddingBottom: '3rem' }}>
          {children}
        </main>

        {/* Floating Jai Assistant Widget */}
        <JaiAssistantWidget />

        {/* Global Footer */}
        <footer style={{
          backgroundColor: '#0f172a',
          color: '#e2e8f0',
          borderTop: '1px solid #1e293b',
          paddingTop: '2.5rem',
          paddingBottom: '2rem',
        }}>
          <div className="container">
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '2rem',
              marginBottom: '2rem',
            }}>
              {/* Outlets Summary */}
              {OUTLETS.map((outlet) => (
                <div key={outlet.name} style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <h3 style={{ fontSize: '1.05rem', color: '#ffffff', fontWeight: 700 }}>
                    {outlet.name}
                  </h3>
                  <p style={{ fontSize: '0.9rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <MapPin size={16} color="#ea4335" />
                    {outlet.location}
                  </p>
                  <p style={{ fontSize: '0.9rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Phone size={16} color="#38bdf8" />
                    <a href={`tel:${outlet.phone}`} style={{ color: '#e2e8f0' }}>{outlet.displayPhone}</a>
                  </p>
                  <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.25rem' }}>
                    <a
                      href={`https://wa.me/${outlet.whatsapp}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-whatsapp"
                      style={{ padding: '0.4rem 0.75rem', fontSize: '0.8rem', minHeight: 'auto' }}
                    >
                      <MessageCircle size={14} /> WhatsApp
                    </a>
                    <a
                      href={outlet.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-outline"
                      style={{ padding: '0.4rem 0.75rem', fontSize: '0.8rem', minHeight: 'auto', backgroundColor: '#1e293b', color: '#ffffff', borderColor: '#334155' }}
                    >
                      <MapPin size={14} /> Maps
                    </a>
                  </div>
                </div>
              ))}

              {/* Operating Info & Admin */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <h3 style={{ fontSize: '1.05rem', color: '#ffffff', fontWeight: 700 }}>
                  Business Info
                </h3>
                <p style={{ fontSize: '0.9rem', color: '#94a3b8' }}>
                  <strong>Hours:</strong> {OPENING_HOURS}
                </p>
                <p style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
                  Authentic lubricants, 2-wheeler tyres, and tyre tubes with identical pricing at both outlets.
                </p>
                <div style={{ marginTop: 'auto', paddingTop: '0.5rem' }}>
                  <Link href="/admin/login" style={{ fontSize: '0.8rem', color: '#64748b', textDecoration: 'underline' }}>
                    Admin Portal
                  </Link>
                </div>
              </div>
            </div>

            <div style={{
              borderTop: '1px solid #1e293b',
              paddingTop: '1.5rem',
              textAlign: 'center',
              fontSize: '0.8rem',
              color: '#64748b',
            }}>
              &copy; {new Date().getFullYear()} Jai Ambe Traders & Jai Bhawani Agencies. All rights reserved.
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
