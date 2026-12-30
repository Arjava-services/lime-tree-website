import React from 'react';
import { Link } from 'react-router-dom';

export default function MobileBrandPills({ activeRoute = 'home' }) {
  return (
    <nav className="mobile-brand-pills-bar" aria-label="Mobile Brand Switcher">
      <div className="container mobile-pills-container">
        <Link
          to="/riyaa-trends"
          className={`mobile-brand-pill${activeRoute === 'riyaa' ? ' active' : ''}`}
        >
          <span>👕</span> Riyaa Trends
        </Link>
        <Link
          to="/glow-home"
          className={`mobile-brand-pill${activeRoute === 'glow' ? ' active' : ''}`}
        >
          <span>🕯️</span> Glow Home
        </Link>
        <Link
          to="/earkart"
          className={`mobile-brand-pill${activeRoute === 'earkart' ? ' active' : ''}`}
        >
          <span>✨</span> Earkart
        </Link>
        <Link
          to="/orders"
          className={`mobile-brand-pill${activeRoute === 'orders' ? ' active' : ''}`}
        >
          <span>📦</span> Order History
        </Link>
      </div>
    </nav>
  );
}
