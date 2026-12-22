/**
 * SMTP Email Service for LIMETREE
 * Uses Nodemailer with .env SMTP credentials and logs all attempts to `email_logs`.
 */

const nodemailer = require('nodemailer');
const { getDb } = require('../db/database');
const { getTemplateByKey, renderString, wrapLayout, escapeHtml } = require('./emailTemplates');

let customTransporter = null;
let cachedTransporter = null;
let cachedConfigKey = null;

class EmailServiceError extends Error {
  constructor(message, statusCode = 500, code = 'EMAIL_ERROR') {
    super(message);
    this.name = 'EmailServiceError';
    this.statusCode = statusCode;
    this.code = code;
  }
}

function isPlaceholderCredential(val) {
  if (!val) return true;
  const lower = String(val).trim().toLowerCase();
  return (
    lower === '' ||
    lower === 'your-email@gmail.com' ||
    lower === 'your-16-char-app-password' ||
    lower.startsWith('replace-with-')
  );
}

function getSmtpConfig() {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const secure = String(process.env.SMTP_SECURE || 'false').toLowerCase() === 'true';
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const fromName = process.env.SMTP_FROM_NAME || process.env.BRAND_NAME || 'LIMETREE';
  const fromEmail = process.env.SMTP_FROM_EMAIL || user;

  return { host, port, secure, user, pass, fromName, fromEmail };
}

function validateSmtpConfig(cfg) {
  if (isPlaceholderCredential(cfg.host) || isPlaceholderCredential(cfg.user) || isPlaceholderCredential(cfg.pass)) {
    throw new EmailServiceError(
      'SMTP is not configured. Please set valid SMTP_HOST, SMTP_USER, and SMTP_PASS values in your .env file.',
      503,
      'SMTP_NOT_CONFIGURED'
    );
  }
}

function getTransporter() {
  if (customTransporter) {
    return customTransporter;
  }

  const cfg = getSmtpConfig();
  validateSmtpConfig(cfg);

  const configKey = `${cfg.host}:${cfg.port}:${cfg.secure}:${cfg.user}`;
  if (cachedTransporter && cachedConfigKey === configKey) {
    return cachedTransporter;
  }

  cachedTransporter = nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.secure,
    auth: {
      user: cfg.user,
      pass: cfg.pass,
    },
    pool: true,
    maxConnections: 5,
    maxMessages: 100,
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });
  cachedConfigKey = configKey;

  return cachedTransporter;
}

/**
 * Allows injecting a mock/test transporter during automated tests
 */
function setTransporter(transporter) {
  customTransporter = transporter;
}

function logEmail({
  recipient,
  subject,
  templateKey = null,
  emailType = 'general',
  status,
  messageId = null,
  errorMessage = null,
  metadata = null,
}) {
  try {
    const db = getDb();
    const stmt = db.prepare(`
      INSERT INTO email_logs (recipient, subject, template_key, email_type, status, message_id, error_message, metadata)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const result = stmt.run(
      recipient,
      subject,
      templateKey,
      emailType,
      status,
      messageId,
      errorMessage,
      metadata ? JSON.stringify(metadata) : null
    );
    return result.lastInsertRowid;
  } catch (dbErr) {
    // Never crash the request if logging fails, just write to stderr
    console.error('[EmailLog] Failed to write email_logs:', dbErr.message);
    return null;
  }
}

/**
 * Send an email (raw HTML/text or wrapped in Limetree layout)
 */
async function sendEmail({
  to,
  subject,
  html,
  text,
  templateKey = null,
  emailType = 'general',
  metadata = null,
}) {
  const cfg = getSmtpConfig();
  const fromAddress = cfg.fromEmail
    ? `"${cfg.fromName.replace(/"/g, '')}" <${cfg.fromEmail}>`
    : `"${cfg.fromName.replace(/"/g, '')}" <noreply@limetree.local>`;

  try {
    const transporter = getTransporter();
    const info = await transporter.sendMail({
      from: fromAddress,
      to,
      subject,
      text: text || undefined,
      html: html || undefined,
    });

    const logId = logEmail({
      recipient: to,
      subject,
      templateKey,
      emailType,
      status: 'sent',
      messageId: info.messageId || null,
      metadata,
    });

    return {
      success: true,
      messageId: info.messageId || null,
      logId,
    };
  } catch (err) {
    const safeError = err instanceof EmailServiceError
      ? err.message
      : `SMTP delivery failed: ${err.message}`;

    logEmail({
      recipient: to,
      subject,
      templateKey,
      emailType,
      status: 'failed',
      errorMessage: safeError,
      metadata,
    });

    if (err instanceof EmailServiceError) {
      throw err;
    }
    throw new EmailServiceError(safeError, 502, 'SMTP_DELIVERY_FAILED');
  }
}

/**
 * Send an email using a database template (`email_templates`)
 */
async function sendTemplatedEmail({
  to,
  templateKey,
  variables = {},
  subjectOverride = null,
  emailType = 'template',
  metadata = null,
}) {
  const template = getTemplateByKey(templateKey);
  if (!template) {
    throw new EmailServiceError(
      `Email template '${templateKey}' not found or is inactive.`,
      404,
      'TEMPLATE_NOT_FOUND'
    );
  }

  // Build optional CTA block for general_notification safely
  const enrichedVars = { ...variables };
  if (templateKey === 'general_notification' && !enrichedVars.ctaBlock) {
    if (enrichedVars.ctaUrl && enrichedVars.ctaText) {
      enrichedVars.ctaBlock = `<div class="btn-wrap"><a href="${escapeHtml(enrichedVars.ctaUrl)}" class="btn">${escapeHtml(enrichedVars.ctaText)}</a></div>`;
    } else {
      enrichedVars.ctaBlock = '';
    }
  }

  const renderedSubject = subjectOverride
    ? renderString(subjectOverride, enrichedVars)
    : renderString(template.subject, enrichedVars);
  const renderedHtml = renderString(template.html_body, enrichedVars);
  const renderedText = renderString(template.text_body, enrichedVars);

  return sendEmail({
    to,
    subject: renderedSubject,
    html: renderedHtml,
    text: renderedText,
    templateKey,
    emailType,
    metadata,
  });
}

/**
 * Build a clean Limetree-branded HTML email for custom messages
 */
function buildCustomHtmlEmail({ heading, message, name = 'Customer', ctaText, ctaUrl }) {
  const ctaBlock =
    ctaUrl && ctaText
      ? `<div class="btn-wrap"><a href="${escapeHtml(ctaUrl)}" class="btn">${escapeHtml(ctaText)}</a></div>`
      : '';

  const rawTemplate = wrapLayout({
    title: escapeHtml(heading),
    preheader: escapeHtml(heading),
    bodyContent: `
      <h2>${escapeHtml(heading)}</h2>
      <p>Hello ${escapeHtml(name)},</p>
      <p>${escapeHtml(message).replace(/\n/g, '<br/>')}</p>
      ${ctaBlock}
    `,
  });

  return renderString(rawTemplate, {});
}

async function verifySmtpConnection() {
  const transporter = getTransporter();
  await transporter.verify();
  return true;
}

function getEmailLogs({ limit = 50, offset = 0, recipient = null, status = null } = {}) {
  const db = getDb();
  const conditions = [];
  const params = [];

  if (recipient) {
    conditions.push('recipient = ?');
    params.push(recipient.trim().toLowerCase());
  }
  if (status && ['sent', 'failed'].includes(status)) {
    conditions.push('status = ?');
    params.push(status);
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const safeLimit = Math.min(Math.max(Number(limit) || 50, 1), 200);
  const safeOffset = Math.max(Number(offset) || 0, 0);

  const rows = db
    .prepare(
      `SELECT id, recipient, subject, template_key, email_type, status, message_id, error_message, metadata, created_at
       FROM email_logs ${whereClause} ORDER BY id DESC LIMIT ? OFFSET ?`
    )
    .all(...params, safeLimit, safeOffset);

  const countRow = db
    .prepare(`SELECT COUNT(*) as total FROM email_logs ${whereClause}`)
    .get(...params);

  return {
    logs: rows,
    total: countRow.total,
    limit: safeLimit,
    offset: safeOffset,
  };
}

module.exports = {
  EmailServiceError,
  sendEmail,
  sendTemplatedEmail,
  buildCustomHtmlEmail,
  verifySmtpConnection,
  getEmailLogs,
  setTransporter,
};
