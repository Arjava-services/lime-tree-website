import React from 'react';
import { Link } from 'react-router-dom';

export default function SiteFooter({
  metaText = 'GSTIN: 33AAAAA0000A1Z5 · HSN: 610910',
  showSizeChartLink = false,
}) {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand-col">
            <Link
              to="/"
              className="footer-logo"
              aria-label="LIMETREE Home"
              style={{ display: 'inline-block', textDecoration: 'none' }}
            >
              <img
                src="/assets/logo-transparent.png"
                alt="LIMETREE"
                style={{
                  height: '44px',
                  width: 'auto',
                  objectFit: 'contain',
                  marginBottom: '0.8rem',
                  display: 'block',
                  mixBlendMode: 'multiply',
                }}
              />
            </Link>
            <p className="footer-desc">
              A harmonious multi-business retail collective bringing together Riyaa Trends fashion, Glow Home botanical
              candles, and Earkart artisanal jewellery under one seamless destination.
            </p>
            <div style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>{metaText}</div>
          </div>

          <div>
            <h4 className="footer-col-title">The Three Houses</h4>
            <ul className="footer-links">
              <li>
                <Link to="/riyaa-trends">Riyaa Trends (Fashion &amp; Apparel)</Link>
              </li>
              <li>
                <Link to="/glow-home">Glow Home (Botanical Candles)</Link>
              </li>
              <li>
                <Link to="/earkart">Earkart (Artisanal Ear Studs)</Link>
              </li>
              <li>
                <Link to="/">Collective Catalog</Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="footer-col-title">Customer Concierge</h4>
            <ul className="footer-links">
              <li>
                <a
                  href="tel:+918049201800"
                  className="footer-helpline-link"
                  style={{ color: 'var(--color-leaf-green)', fontWeight: 700 }}
                >
                  📞 Helpline: +91 80 4920 1800
                </a>
              </li>
              <li>
                <a
                  href="https://wa.me/919876543210?text=Hello%20Limetree%20Concierge,%20I%20need%20assistance."
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: '#185735', fontWeight: 600 }}
                >
                  💬 WhatsApp: +91 98765 43210
                </a>
              </li>
              <li>
                <a href="mailto:care@limetree.in">✉️ care@limetree.in</a>
              </li>
              <li style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)', margin: '0.2rem 0 0.5rem 0' }}>
                ⏱️ Mon – Sat: 9:00 AM – 8:00 PM IST
              </li>
              <li>
                <Link to="/orders">Track Order &amp; Delivery</Link>
              </li>
              <li>
                <Link to="/orders">7-Day Return Request</Link>
              </li>
              {showSizeChartLink ? (
                <li>
                  <a
                    href="#size-guide"
                    onClick={(e) => {
                      e.preventDefault();
                      window.limetreeStore?.openSizeGuideModal();
                    }}
                  >
                    Apparel Size Chart
                  </a>
                </li>
              ) : (
                <li>
                  <Link to="/orders">Download GST Invoices</Link>
                </li>
              )}
            </ul>
          </div>

          <div>
            <h4 className="footer-col-title">Store Management</h4>
            <ul className="footer-links">
              <li>
                <Link to="/admin">Executive Admin Dashboard</Link>
              </li>
              <li>
                <Link to="/admin">Bulk Product CSV Upload</Link>
              </li>
              <li>
                <Link to="/admin">LIFO Stock Valuation</Link>
              </li>
              <li>
                <Link to="/admin">Sales &amp; Inventory Reports</Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <div>&copy; 2026 LIMETREE Multi-Business Retail Platform. All rights reserved.</div>
          <div>Complies with Indian GST, Consumer Protection E-Commerce Rules &amp; LIFO Inventory Valuation.</div>
        </div>
      </div>
    </footer>
  );
}
