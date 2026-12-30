import React from 'react';

export default function FloatingHelpline() {
  return (
    <aside className="floating-helpline-widget" id="floatingHelplineWidget" aria-label="Quick Customer Support">
      <a
        href="tel:+918049201800"
        className="floating-helpline-btn"
        aria-label="Call Customer Helpline at +91 80 4920 1800"
        title="Call Helpline: +91 80 4920 1800"
      >
        <span className="floating-helpline-icon">📞</span>
        <span className="floating-helpline-text">
          Helpline · <strong>+91 80 4920 1800</strong>
        </span>
      </a>
      <a
        href="https://wa.me/919876543210?text=Hello%20Limetree%20Concierge,%20I%20would%20like%20assistance."
        target="_blank"
        rel="noopener noreferrer"
        className="floating-wa-btn"
        aria-label="Chat on WhatsApp"
        title="WhatsApp Concierge"
      >
        <span className="floating-wa-icon">💬</span>
      </a>
    </aside>
  );
}
