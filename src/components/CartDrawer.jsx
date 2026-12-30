import React from 'react';

export default function CartDrawer({ showCoupon = true }) {
  return (
    <>
      <div className="drawer-backdrop" id="drawerBackdrop"></div>
      <aside className="cart-drawer" id="cartDrawer" aria-label="Shopping Bag">
        <div className="drawer-header">
          <h3 className="drawer-title">Shopping Bag</h3>
          <button className="drawer-close-btn" id="cartDrawerCloseBtn" aria-label="Close Shopping Bag">
            &times;
          </button>
        </div>

        <div className="drawer-body" id="cartDrawerBody"></div>

        <div className="drawer-footer">
          {showCoupon && (
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
              <input
                type="text"
                id="couponCodeInput"
                placeholder="Promo code (e.g. LIMETREE10)"
                style={{
                  flex: 1,
                  padding: '0.5rem 0.8rem',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--color-border)',
                  fontSize: '0.85rem',
                  textTransform: 'uppercase',
                }}
              />
              <button className="btn btn-secondary btn-sm" id="applyCouponBtn">
                Apply
              </button>
            </div>
          )}

          <div className="drawer-summary-row">
            <span>Bag Subtotal:</span>
            <span id="cartSubtotalDisplay">₹0</span>
          </div>

          <button
            className="btn btn-primary btn-lg"
            id="cartCheckoutBtn"
            style={{ width: '100%', marginTop: '0.5rem' }}
          >
            Proceed to Secure Checkout
          </button>
        </div>
      </aside>
    </>
  );
}
