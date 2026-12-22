/**
 * Reusable HTML Email Templates & Renderer for LIMETREE
 * Seeds default templates into `email_templates` table and renders {{variables}} safely.
 */

const { getDb } = require('../db/database');

/**
 * Escape HTML special characters in user-supplied template variables
 * unless explicitly marked as raw (triple braces {{{var}}}).
 */
function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Shared LIMETREE branded email layout wrapper
 */
function wrapLayout({ title, preheader, bodyContent }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
  <style>
    body { margin: 0; padding: 0; background-color: #f4f6f3; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1f2937; }
    .wrapper { width: 100%; background-color: #f4f6f3; padding: 32px 16px; }
    .container { max-width: 580px; margin: 0 auto; background-color: #ffffff; border-radius: 14px; overflow: hidden; box-shadow: 0 4px 20px rgba(20, 40, 25, 0.08); border: 1px solid #e5ebe3; }
    .header { background: linear-gradient(135deg, #1b4332 0%, #2d6a4f 100%); padding: 28px 32px; text-align: center; }
    .brand { margin: 0; font-size: 24px; font-weight: 700; letter-spacing: 3px; color: #f8faf7; }
    .tagline { margin: 6px 0 0; font-size: 12px; letter-spacing: 1px; color: #b7e4c7; text-transform: uppercase; }
    .content { padding: 32px; line-height: 1.65; font-size: 15px; color: #374151; }
    .content h2 { margin-top: 0; color: #1b4332; font-size: 20px; }
    .otp-box { margin: 24px 0; padding: 20px; background-color: #f0f7f2; border: 1.5px dashed #40916c; border-radius: 10px; text-align: center; }
    .otp-code { font-size: 34px; font-weight: 800; letter-spacing: 8px; color: #1b4332; font-family: 'Courier New', Courier, monospace; }
    .btn-wrap { text-align: center; margin: 28px 0; }
    .btn { display: inline-block; padding: 14px 30px; background-color: #2d6a4f; color: #ffffff !important; text-decoration: none; font-weight: 600; font-size: 15px; border-radius: 8px; }
    .meta-note { font-size: 13px; color: #6b7280; background-color: #f9fafb; padding: 14px 16px; border-radius: 8px; border-left: 3px solid #52b788; margin-top: 20px; }
    .footer { padding: 20px 32px; background-color: #f8faf7; border-top: 1px solid #e5ebe3; text-align: center; font-size: 12px; color: #6b7280; }
    .footer strong { color: #1b4332; }
  </style>
</head>
<body>
  <span style="display:none!important;visibility:hidden;opacity:0;color:transparent;height:0;width:0;">${preheader || ''}</span>
  <div class="wrapper">
    <div class="container">
      <div class="header">
        <h1 class="brand">LIMETREE</h1>
        <p class="tagline">Riyaa Trends &bull; Glow Home &bull; Earkart</p>
      </div>
      <div class="content">
        ${bodyContent}
      </div>
      <div class="footer">
        <p>&copy; {{year}} <strong>LIMETREE</strong>. All rights reserved.</p>
        <p>If you did not request this email, you can safely ignore it.</p>
      </div>
    </div>
  </div>
</body>
</html>`;
}

const DEFAULT_TEMPLATES = [
  {
    template_key: 'otp_verification',
    name: 'OTP Verification Code',
    subject: 'Your {{brandName}} Verification Code: {{otp}}',
    variables: ['name', 'otp', 'expiryMinutes', 'purpose', 'brandName', 'year'],
    html_body: wrapLayout({
      title: 'OTP Verification',
      preheader: 'Your one-time verification code is {{otp}}',
      bodyContent: `
        <h2>Verify Your Identity</h2>
        <p>Hello {{name}},</p>
        <p>Use the one-time password (OTP) below to complete your <strong>{{purpose}}</strong> on {{brandName}}:</p>
        <div class="otp-box">
          <div class="otp-code">{{otp}}</div>
        </div>
        <div class="meta-note">
          This code expires in <strong>{{expiryMinutes}} minutes</strong>. For your security, never share this code with anyone, including {{brandName}} support.
        </div>
      `,
    }),
    text_body:
      'Hello {{name}},\n\nYour {{brandName}} verification code for {{purpose}} is: {{otp}}\n\nThis code expires in {{expiryMinutes}} minutes. Never share it with anyone.',
  },
  {
    template_key: 'email_verification',
    name: 'Email Address Verification',
    subject: 'Verify your email address for {{brandName}}',
    variables: ['name', 'verificationUrl', 'otp', 'expiryMinutes', 'brandName', 'year'],
    html_body: wrapLayout({
      title: 'Verify Your Email',
      preheader: 'Confirm your email address to activate your account.',
      bodyContent: `
        <h2>Confirm Your Email Address</h2>
        <p>Hello {{name}},</p>
        <p>Welcome to <strong>{{brandName}}</strong>! Please verify your email address by clicking the button below:</p>
        <div class="btn-wrap">
          <a href="{{verificationUrl}}" class="btn">Verify Email Address</a>
        </div>
        <p>Or enter this verification code manually:</p>
        <div class="otp-box">
          <div class="otp-code">{{otp}}</div>
        </div>
        <div class="meta-note">
          This verification link and code will expire in <strong>{{expiryMinutes}} minutes</strong>.<br/>
          If the button doesn't work, copy and paste this link into your browser:<br/>
          <span style="word-break:break-all;color:#2d6a4f;">{{verificationUrl}}</span>
        </div>
      `,
    }),
    text_body:
      'Hello {{name}},\n\nWelcome to {{brandName}}! Verify your email by visiting:\n{{verificationUrl}}\n\nOr use code: {{otp}}\n\nExpires in {{expiryMinutes}} minutes.',
  },
  {
    template_key: 'general_notification',
    name: 'General Notification',
    subject: '{{subject}}',
    variables: ['name', 'heading', 'message', 'ctaText', 'ctaUrl', 'brandName', 'year'],
    html_body: wrapLayout({
      title: '{{heading}}',
      preheader: '{{heading}}',
      bodyContent: `
        <h2>{{heading}}</h2>
        <p>Hello {{name}},</p>
        <p>{{message}}</p>
        {{{ctaBlock}}}
      `,
    }),
    text_body: 'Hello {{name}},\n\n{{heading}}\n\n{{message}}',
  },
  {
    template_key: 'order_confirmation',
    name: 'Order Confirmation',
    subject: 'Order Confirmed #{{orderId}} - {{brandName}}',
    variables: ['name', 'orderId', 'businessName', 'totalAmount', 'orderUrl', 'brandName', 'year'],
    html_body: wrapLayout({
      title: 'Order Confirmation',
      preheader: 'Thank you for your order #{{orderId}}!',
      bodyContent: `
        <h2>Thank You for Your Order!</h2>
        <p>Hello {{name}},</p>
        <p>We have received your order <strong>#{{orderId}}</strong> from <strong>{{businessName}}</strong>.</p>
        <div class="meta-note">
          <strong>Order ID:</strong> #{{orderId}}<br/>
          <strong>Store:</strong> {{businessName}}<br/>
          <strong>Total Paid:</strong> {{totalAmount}}
        </div>
        <div class="btn-wrap">
          <a href="{{orderUrl}}" class="btn">View Order Status</a>
        </div>
      `,
    }),
    text_body:
      'Hello {{name}},\n\nThank you for your order #{{orderId}} from {{businessName}}.\nTotal: {{totalAmount}}\nView status: {{orderUrl}}',
  },
];

/**
 * Seed default templates if they do not exist yet
 */
function seedDefaultTemplates(db = getDb()) {
  const checkStmt = db.prepare('SELECT id FROM email_templates WHERE template_key = ?');
  const insertStmt = db.prepare(`
    INSERT INTO email_templates (template_key, name, subject, html_body, text_body, variables, is_active)
    VALUES (?, ?, ?, ?, ?, ?, 1)
  `);

  for (const tpl of DEFAULT_TEMPLATES) {
    const existing = checkStmt.get(tpl.template_key);
    if (!existing) {
      insertStmt.run(
        tpl.template_key,
        tpl.name,
        tpl.subject,
        tpl.html_body,
        tpl.text_body,
        JSON.stringify(tpl.variables)
      );
    }
  }
}

/**
 * Render template string replacing {{{rawVar}}} and {{escapedVar}}
 */
function renderString(templateStr, data = {}) {
  if (!templateStr) return '';
  const defaults = {
    brandName: process.env.BRAND_NAME || 'LIMETREE',
    year: new Date().getFullYear(),
    name: 'Customer',
  };
  const merged = { ...defaults, ...data };

  // Replace triple braces first (raw trusted HTML blocks built internally)
  let output = templateStr.replace(/\{\{\{\s*([a-zA-Z0-9_]+)\s*\}\}\}/g, (_, key) => {
    return merged[key] !== undefined && merged[key] !== null ? String(merged[key]) : '';
  });

  // Replace double braces with HTML-escaped values
  output = output.replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (_, key) => {
    return merged[key] !== undefined && merged[key] !== null ? escapeHtml(merged[key]) : '';
  });

  return output;
}

function getTemplateByKey(templateKey, db = getDb()) {
  return db
    .prepare('SELECT * FROM email_templates WHERE template_key = ? AND is_active = 1')
    .get(templateKey);
}

function listTemplates(db = getDb()) {
  return db
    .prepare(
      'SELECT id, template_key, name, subject, variables, is_active, created_at, updated_at FROM email_templates ORDER BY id ASC'
    )
    .all();
}

function upsertTemplate({ template_key, name, subject, html_body, text_body = '', variables = [], is_active = 1 }, db = getDb()) {
  const existing = db.prepare('SELECT id FROM email_templates WHERE template_key = ?').get(template_key);
  const varsJson = JSON.stringify(Array.isArray(variables) ? variables : []);

  if (existing) {
    db.prepare(`
      UPDATE email_templates
      SET name = ?, subject = ?, html_body = ?, text_body = ?, variables = ?, is_active = ?, updated_at = datetime('now')
      WHERE template_key = ?
    `).run(name, subject, html_body, text_body, varsJson, is_active ? 1 : 0, template_key);
  } else {
    db.prepare(`
      INSERT INTO email_templates (template_key, name, subject, html_body, text_body, variables, is_active)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(template_key, name, subject, html_body, text_body, varsJson, is_active ? 1 : 0);
  }

  return db.prepare('SELECT * FROM email_templates WHERE template_key = ?').get(template_key);
}

module.exports = {
  seedDefaultTemplates,
  renderString,
  getTemplateByKey,
  listTemplates,
  upsertTemplate,
  wrapLayout,
  escapeHtml,
};
