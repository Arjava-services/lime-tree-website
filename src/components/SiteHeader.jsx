import React from 'react';
import { Link } from 'react-router-dom';

export default function SiteHeader({
  activeRoute = 'home',
  searchPlaceholder = 'Search clothes, candles, studs...',
  wishlistMessage = 'Select a brand below to explore products and saved wishlist items.',
}) {
  const handleWishlistClick = () => {
    window.limetreeStore?.showToast(wishlistMessage, 'info');
  };

  return (
    <header className="site-header">
      <div className="container header-container">
        {/* Brand Logo */}
        <Link to="/" className="brand-logo" aria-label="LIMETREE Collective">
          <img
            src="/assets/logo-transparent.png"
            alt="LIMETREE - Three Brands One Destination"
            className="site-logo-img"
          />
        </Link>

        {/* Desktop Navigation: Single-Line Refined Luxury Links */}
        <nav className="main-nav" aria-label="Main Navigation">
          <Link to="/riyaa-trends" className={`nav-link${activeRoute === 'riyaa' ? ' active' : ''}`}>
            Riyaa Trends
          </Link>
          <Link to="/glow-home" className={`nav-link${activeRoute === 'glow' ? ' active' : ''}`}>
            Glow Home
          </Link>
          <Link to="/earkart" className={`nav-link${activeRoute === 'earkart' ? ' active' : ''}`}>
            Earkart
          </Link>
          <Link to="/orders" className={`nav-link${activeRoute === 'orders' ? ' active' : ''}`}>
            Order History
          </Link>
        </nav>

        {/* Action Buttons with Bespoke Stroke SVGs */}
        <div className="header-actions">
          <button
            className="action-btn header-search-toggle-btn"
            id="headerSearchToggleBtn"
            title="Search Catalog"
            aria-label="Search Catalog"
          >
            <svg
              className="search-svg-icon"
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
          </button>

          <Link
            to="/orders"
            className={`action-btn header-orders-btn${activeRoute === 'orders' ? ' active' : ''}`}
            title="Track Orders & Deliveries"
            aria-label="Order History"
          >
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
              <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
              <line x1="12" y1="22.08" x2="12" y2="12"></line>
            </svg>
            <span className="badge-count" id="headerOrdersCount" style={{ display: 'none' }}>
              0
            </span>
          </Link>

          <button
            className="action-btn"
            id="headerWishlistBtn"
            title="Wishlist"
            aria-label="Wishlist"
            onClick={handleWishlistClick}
          >
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
            </svg>
            <span className="badge-count" id="headerWishlistCount" style={{ display: 'none' }}>
              0
            </span>
          </button>

          <button
            className="action-btn"
            id="headerCartBtn"
            title="Shopping Bag"
            aria-label="Shopping Cart"
          >
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <path d="M16 10a4 4 0 0 1-8 0"></path>
            </svg>
            <span className="badge-count" id="headerCartCount" style={{ display: 'none' }}>
              0
            </span>
          </button>

          <button
            className="mobile-menu-toggle-btn"
            id="mobileMenuToggleBtn"
            aria-label="Open Navigation Menu"
          >
            <span className="menu-hamburger-icon">☰</span>
            <span className="menu-text">Menu</span>
          </button>
        </div>
      </div>

      {/* Expandable Search Overlay */}
      <div className="header-search-overlay" id="headerSearchOverlay">
        <div className="container header-search-inner">
          <div className="header-search">
            <svg
              className="search-svg-icon"
              viewBox="0 0 24 24"
              width="16"
              height="16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input
              type="text"
              id="headerSearchInput"
              placeholder={searchPlaceholder}
              autoComplete="off"
              aria-label="Search Catalog"
            />
            <button className="search-close-btn" id="headerSearchCloseBtn" aria-label="Close search">
              ✕
            </button>
            <div className="search-results-dropdown" id="searchResultsDropdown"></div>
          </div>
        </div>
      </div>
    </header>
  );
}
