import Link from 'next/link';
import { OUTLETS, APPROVED_BRANDS, APPROVED_CATEGORIES, OPENING_HOURS } from '@/config/business';
import { 
  Tag, 
  Phone, 
  MessageCircle, 
  MapPin, 
  CheckCircle2, 
  ShieldCheck, 
  Clock, 
  ArrowRight, 
  Droplets, 
  Disc, 
  CircleDot,
  Building2,
  PhoneCall,
  Sparkles
} from 'lucide-react';

export default function HomePage() {
  return (
    <div className="animate-fade-in" style={{ paddingTop: '1.25rem' }}>
      
      {/* 1. Hero & Dual Identity Card */}
      <section className="container" style={{ marginBottom: '2rem' }}>
        <div className="card" style={{
          backgroundColor: '#0f172a',
          color: '#ffffff',
          padding: '2.25rem 1.25rem',
          textAlign: 'center',
          position: 'relative',
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--shadow-lg)',
          border: '1px solid #1e293b',
        }}>
          {/* Authenticity Badge */}
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            backgroundColor: 'rgba(217, 119, 6, 0.18)',
            color: '#fde68a',
            border: '1px solid rgba(217, 119, 6, 0.45)',
            padding: '0.4rem 0.85rem',
            borderRadius: '9999px',
            fontSize: '0.8rem',
            fontWeight: 700,
            marginBottom: '1.25rem',
            letterSpacing: '0.03em',
          }}>
            <ShieldCheck size={16} /> 100% GENUINE & AUTHORIZED DEALER
          </div>

          {/* Dual Business Title */}
          <div style={{ marginBottom: '1rem' }}>
            <h1 style={{
              fontSize: 'clamp(1.6rem, 5.5vw, 2.35rem)',
              fontWeight: 900,
              lineHeight: 1.15,
              letterSpacing: '-0.02em',
              color: '#ffffff',
            }}>
              JAI AMBE TRADERS
            </h1>
            <div style={{
              fontSize: 'clamp(1.1rem, 3.5vw, 1.4rem)',
              fontWeight: 800,
              color: 'var(--accent)',
              marginTop: '0.35rem',
              letterSpacing: '0.02em',
            }}>
              + JAI BHAWANI AGENCIES
            </div>
          </div>

          {/* Simple Direct Subheading */}
          <p style={{
            fontSize: '0.95rem',
            color: '#cbd5e1',
            maxWidth: '580px',
            margin: '0 auto 1.75rem',
            lineHeight: 1.5,
          }}>
            Nagpur's trusted direct supplier for <strong>Lubricants</strong>, <strong>2 Wheeler Tyres</strong>, and <strong>Tyre Tubes</strong>. Retail customers, garages, auto drivers, and wholesale buyers welcome.
          </p>

          {/* Prominent Call to Action */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
            <Link
              href="/prices"
              id="hero-view-prices-btn"
              className="btn btn-accent"
              style={{
                width: '100%',
                maxWidth: '340px',
                fontSize: '1.1rem',
                padding: '0.9rem 1.5rem',
                fontWeight: 800,
                letterSpacing: '0.03em',
                boxShadow: '0 6px 20px 0 rgba(217, 119, 6, 0.45)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
              }}
            >
              <Tag size={22} /> VIEW LATEST PRICES <ArrowRight size={18} />
            </Link>
            
            <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
              Identical verified prices across both Nagpur outlets
            </span>
          </div>
        </div>
      </section>

      {/* 2. Key Business Offerings (What We Sell) */}
      <section className="container" style={{ marginBottom: '2.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--primary)', lineHeight: 1.2 }}>
              What We Sell
            </h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Complete range available for retail purchase and bulk wholesale
            </p>
          </div>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '1rem',
        }}>
          {/* Lubricants */}
          <div className="card" style={{ borderLeft: '4px solid var(--accent)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
                <div style={{
                  backgroundColor: 'var(--accent-light)',
                  color: 'var(--accent-text)',
                  width: '44px',
                  height: '44px',
                  borderRadius: 'var(--radius-md)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                  <Droplets size={24} color="var(--accent)" />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--primary)' }}>Lubricants</h3>
                  <span className="badge badge-accent">Engine & Gear Oils</span>
                </div>
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
                4T synthetic and mineral 2-wheeler engine oils, gear oils, and greases in 900ml, 1L, and bulk packaging.
              </p>
            </div>
            <div style={{ marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--success-text)' }}>✓ Retail & Wholesale</span>
              <Link href="/prices?category=Lubricants" style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                Check Rates &rarr;
              </Link>
            </div>
          </div>

          {/* 2 Wheeler Tyres */}
          <div className="card" style={{ borderLeft: '4px solid var(--primary)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
                <div style={{
                  backgroundColor: '#e2e8f0',
                  color: 'var(--primary)',
                  width: '44px',
                  height: '44px',
                  borderRadius: 'var(--radius-md)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                  <Disc size={24} color="var(--primary)" />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--primary)' }}>2 Wheeler Tyres</h3>
                  <span className="badge badge-brand">Front & Rear</span>
                </div>
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
                Scooter and motorcycle tyres across popular rim sizes (90/90-12, 2.75-17, 3.00-17, 2.75-18, 3.00-18, 90/90-18).
              </p>
            </div>
            <div style={{ marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--success-text)' }}>✓ All Standard Sizes</span>
              <Link href="/prices?category=2+Wheeler+Tyres" style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                Check Rates &rarr;
              </Link>
            </div>
          </div>

          {/* Tyre Tubes */}
          <div className="card" style={{ borderLeft: '4px solid #059669', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
                <div style={{
                  backgroundColor: 'var(--success-bg)',
                  color: 'var(--success-text)',
                  width: '44px',
                  height: '44px',
                  borderRadius: 'var(--radius-md)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                  <CircleDot size={24} color="#059669" />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--primary)' }}>Tyre Tubes</h3>
                  <span className="badge badge-success">Butyl & Rubber</span>
                </div>
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
                Heavy-duty leak-resistant butyl inner tubes for 2-wheelers and scooters matching standard tyre dimensions.
              </p>
            </div>
            <div style={{ marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--success-text)' }}>✓ Heavy Duty Quality</span>
              <Link href="/prices?category=Tyre+Tubes" style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                Check Rates &rarr;
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Approved Brands (Clean Typographic Floating Treatment) */}
      <section className="container" style={{ marginBottom: '2.5rem' }}>
        <div style={{ marginBottom: '1rem' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--primary)', lineHeight: 1.2 }}>
            Approved Official Brands
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            We stock only 100% genuine products directly from authorized company distributors
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))',
          gap: '0.75rem',
        }}>
          {APPROVED_BRANDS.map((brand) => (
            <Link
              key={brand}
              href={`/prices?brand=${encodeURIComponent(brand)}`}
              className="brand-pill"
              style={{
                textDecoration: 'none',
                cursor: 'pointer',
              }}
            >
              <span>{brand}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. Both Outlets & Instant Contact Actions */}
      <section className="container" style={{ marginBottom: '2.5rem' }}>
        <div style={{ marginBottom: '1rem' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--primary)', lineHeight: 1.2 }}>
            Visit or Contact Our Outlets
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Two strategic locations in Nagpur with identical pricing and ready stock
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '1.25rem',
        }}>
          {OUTLETS.map((outlet, idx) => (
            <div
              key={outlet.name}
              className="card"
              style={{
                borderTop: idx === 0 ? '5px solid var(--accent)' : '5px solid var(--primary)',
                boxShadow: 'var(--shadow-md)',
              }}
            >
              {/* Outlet Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                <div>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-text)', textTransform: 'uppercase' }}>
                    Nagpur Outlet {idx + 1}
                  </span>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--primary)' }}>
                    {outlet.name}
                  </h3>
                </div>
                <span className="badge badge-brand">Nagpur</span>
              </div>

              {/* Location & Phone Info */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.95rem', color: 'var(--text-main)' }}>
                  <MapPin size={18} color="var(--maps-color)" style={{ flexShrink: 0 }} />
                  <span><strong>Location:</strong> {outlet.location}</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.95rem', color: 'var(--text-main)' }}>
                  <PhoneCall size={18} color="var(--call-color)" style={{ flexShrink: 0 }} />
                  <span>
                    <strong>Phone:</strong>{' '}
                    <a href={`tel:${outlet.phone}`} style={{ color: 'var(--call-color)', fontWeight: 700, textDecoration: 'underline' }}>
                      {outlet.displayPhone}
                    </a>
                  </span>
                </div>

                <div style={{
                  backgroundColor: 'var(--bg-main)',
                  padding: '0.6rem 0.75rem',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '0.85rem',
                  color: 'var(--text-muted)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  marginTop: '0.25rem',
                }}>
                  <Clock size={16} />
                  <span><strong>Hours:</strong> {OPENING_HOURS}</span>
                </div>
              </div>

              {/* Direct Call & WhatsApp Action Buttons */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem', marginBottom: '0.6rem' }}>
                <a
                  href={`tel:${outlet.phone}`}
                  className="btn btn-call"
                  style={{
                    fontWeight: 700,
                    fontSize: '0.95rem',
                  }}
                >
                  <Phone size={18} /> Call Now
                </a>
                
                <a
                  href={`https://wa.me/${outlet.whatsapp}?text=${encodeURIComponent('Hello, I would like to enquire about products at ' + outlet.name)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-whatsapp"
                  style={{
                    fontWeight: 700,
                    fontSize: '0.95rem',
                  }}
                >
                  <MessageCircle size={18} /> WhatsApp
                </a>
              </div>

              {/* Google Maps Direction Button */}
              <a
                href={outlet.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline"
                style={{
                  width: '100%',
                  fontWeight: 600,
                  fontSize: '0.9rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                }}
              >
                <MapPin size={16} color="var(--maps-color)" /> Open Google Maps Direction
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Direct Price Check Sticky/Floating CTA on Mobile */}
      <section className="container" style={{ marginBottom: '1.5rem' }}>
        <div className="card" style={{
          backgroundColor: 'var(--accent-light)',
          border: '1px solid #fde68a',
          padding: '1.25rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--accent-text)', fontWeight: 800, fontSize: '0.9rem', marginBottom: '0.2rem' }}>
              <Sparkles size={16} /> INSTANT ONLINE CATALOGUE
            </div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--primary)' }}>
              Looking for exact prices, pack sizes, or tyre sizes?
            </h3>
          </div>
          <Link
            href="/prices"
            className="btn btn-accent"
            style={{ fontWeight: 800, fontSize: '0.95rem', padding: '0.75rem 1.25rem' }}
          >
            <Tag size={18} /> BROWSE FULL PRICE LIST
          </Link>
        </div>
      </section>

    </div>
  );
}
