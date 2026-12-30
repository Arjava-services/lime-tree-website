import React from 'react';

export default function GlobalModals() {
  const closeModal = () => window.limetreeStore?.closeModal();

  return (
    <>
      {/* QUICK VIEW / PRODUCT DETAIL MODAL */}
      <div className="modal-overlay" id="quickViewModal">
        <div className="modal-container">
          <button className="modal-close-btn" onClick={closeModal} aria-label="Close Product View">
            &times;
          </button>
          <div id="quickViewModalBody"></div>
        </div>
      </div>

      {/* CHECKOUT MODAL */}
      <div className="modal-overlay" id="checkoutModal">
        <div className="modal-container" style={{ maxWidth: '960px' }}>
          <button className="modal-close-btn" onClick={closeModal} aria-label="Close Checkout">
            &times;
          </button>
          <div id="checkoutModalBody"></div>
        </div>
      </div>

      {/* TAX INVOICE MODAL */}
      <div className="modal-overlay" id="invoiceModal">
        <div className="modal-container" style={{ maxWidth: '860px', background: '#FFFFFF' }}>
          <button
            className="modal-close-btn no-print"
            onClick={closeModal}
            aria-label="Close Invoice"
          >
            &times;
          </button>
          <div id="invoiceModalBody"></div>
        </div>
      </div>
    </>
  );
}
