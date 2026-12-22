/**
 * Express Router for LIMETREE Email, OTP & Verification API
 * Mounted at /api/email
 */

const express = require('express');
const {
  EmailServiceError,
  sendEmail,
  sendTemplatedEmail,
  buildCustomHtmlEmail,
  verifySmtpConnection,
  getEmailLogs,
} = require('../services/emailService');
const {
  createAndSendOtp,
  verifyOtp,
  sendEmailVerification,
  confirmEmailVerification,
} = require('../services/otpService');
const { listTemplates, upsertTemplate } = require('../services/emailTemplates');

const router = express.Router();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function isValidEmail(email) {
  return typeof email === 'string' && EMAIL_REGEX.test(email.trim());
}

function sendSuccess(res, statusCode, message, data = null) {
  const payload = { success: true, message };
  if (data !== null) payload.data = data;
  return res.status(statusCode).json(payload);
}

function sendError(res, err) {
  if (err instanceof EmailServiceError) {
    const payload = {
      success: false,
      message: err.message,
      code: err.code,
    };
    if (err.retryAfter) {
      res.setHeader('Retry-After', String(err.retryAfter));
      payload.retryAfterSeconds = err.retryAfter;
    }
    return res.status(err.statusCode).json(payload);
  }

  console.error('[EmailAPI] Unexpected error:', err);
  return res.status(500).json({
    success: false,
    message: 'An unexpected internal error occurred.',
    code: 'INTERNAL_SERVER_ERROR',
  });
}

/**
 * POST /api/email/send
 * Send a custom email or a templated email
 */
router.post('/send', async (req, res) => {
  try {
    const { to, subject, html, text, message, heading, name, ctaText, ctaUrl, templateKey, variables } = req.body || {};

    if (!isValidEmail(to)) {
      throw new EmailServiceError('A valid recipient email address ("to") is required.', 400, 'INVALID_EMAIL');
    }

    const recipient = to.trim().toLowerCase();

    if (templateKey) {
      const result = await sendTemplatedEmail({
        to: recipient,
        templateKey: String(templateKey).trim(),
        variables: variables && typeof variables === 'object' ? variables : {},
        subjectOverride: subject || null,
        emailType: 'template',
      });
      return sendSuccess(res, 200, 'Templated email sent successfully.', result);
    }

    if (!subject || !String(subject).trim()) {
      throw new EmailServiceError('Email "subject" is required.', 400, 'MISSING_SUBJECT');
    }

    let finalHtml = html;
    const finalText = text || message || '';

    if (!finalHtml && message) {
      finalHtml = buildCustomHtmlEmail({
        heading: heading || subject,
        message,
        name: name || 'Customer',
        ctaText,
        ctaUrl,
      });
    }

    if (!finalHtml && !finalText) {
      throw new EmailServiceError(
        'Provide email content ("html", "text", "message") or a "templateKey".',
        400,
        'MISSING_CONTENT'
      );
    }

    const result = await sendEmail({
      to: recipient,
      subject: String(subject).trim(),
      html: finalHtml,
      text: finalText,
      emailType: 'general',
    });

    return sendSuccess(res, 200, 'Email sent successfully.', result);
  } catch (err) {
    return sendError(res, err);
  }
});

/**
 * POST /api/email/otp/send
 * Generate and send a 6-digit OTP via email
 */
router.post('/otp/send', async (req, res) => {
  try {
    const { email, name, purpose, expiryMinutes } = req.body || {};

    if (!isValidEmail(email)) {
      throw new EmailServiceError('A valid "email" address is required.', 400, 'INVALID_EMAIL');
    }

    const result = await createAndSendOtp({
      email,
      name: name || 'Customer',
      purpose: purpose || 'otp_verification',
      expiryMinutes,
    });

    return sendSuccess(res, 200, 'OTP sent successfully.', result);
  } catch (err) {
    return sendError(res, err);
  }
});

/**
 * POST /api/email/otp/verify
 * Verify a 6-digit OTP code
 */
router.post('/otp/verify', (req, res) => {
  try {
    const { email, otp, purpose } = req.body || {};

    if (!isValidEmail(email)) {
      throw new EmailServiceError('A valid "email" address is required.', 400, 'INVALID_EMAIL');
    }
    if (!otp || !String(otp).trim()) {
      throw new EmailServiceError('An "otp" code is required.', 400, 'MISSING_OTP');
    }

    const result = verifyOtp({
      email,
      otp: String(otp).trim(),
      purpose: purpose || 'otp_verification',
    });

    return sendSuccess(res, 200, 'OTP verified successfully.', result);
  } catch (err) {
    return sendError(res, err);
  }
});

/**
 * POST /api/email/verify/send
 * Send an email verification link + backup OTP
 */
router.post('/verify/send', async (req, res) => {
  try {
    const { email, name } = req.body || {};

    if (!isValidEmail(email)) {
      throw new EmailServiceError('A valid "email" address is required.', 400, 'INVALID_EMAIL');
    }

    const baseUrl = process.env.APP_BASE_URL || `${req.protocol}://${req.get('host')}`;
    const result = await sendEmailVerification({
      email,
      name: name || 'Customer',
      baseUrl,
    });

    return sendSuccess(res, 200, 'Verification email sent successfully.', result);
  } catch (err) {
    return sendError(res, err);
  }
});

/**
 * GET /api/email/verify/confirm?token=...
 * Confirm email verification from a clicked link
 */
router.get('/verify/confirm', (req, res) => {
  try {
    const { token } = req.query;
    const result = confirmEmailVerification({ token });

    if (req.accepts(['html', 'json']) === 'json') {
      return sendSuccess(res, 200, 'Email address verified successfully.', result);
    }

    return res.status(200).send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Email Verified - LIMETREE</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #f4f6f3; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; }
    .card { background: #fff; padding: 40px; border-radius: 14px; max-width: 440px; text-align: center; box-shadow: 0 4px 20px rgba(0,0,0,0.08); border: 1px solid #e5ebe3; }
    h1 { color: #1b4332; margin-top: 0; font-size: 24px; }
    p { color: #374151; line-height: 1.6; }
    .badge { display: inline-block; padding: 6px 14px; background: #d8f3dc; color: #1b4332; border-radius: 999px; font-weight: 600; font-size: 13px; margin-bottom: 16px; }
    a { display: inline-block; margin-top: 20px; padding: 12px 24px; background: #2d6a4f; color: #fff; text-decoration: none; border-radius: 8px; font-weight: 600; }
  </style>
</head>
<body>
  <div class="card">
    <div class="badge">LIMETREE</div>
    <h1>Email Verified!</h1>
    <p>Your email address <strong>${result.email}</strong> has been successfully verified.</p>
    <a href="/">Return to LIMETREE</a>
  </div>
</body>
</html>`);
  } catch (err) {
    if (req.accepts(['html', 'json']) === 'json') {
      return sendError(res, err);
    }
    const statusCode = err instanceof EmailServiceError ? err.statusCode : 400;
    return res.status(statusCode).send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Verification Failed - LIMETREE</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #f4f6f3; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; }
    .card { background: #fff; padding: 40px; border-radius: 14px; max-width: 440px; text-align: center; box-shadow: 0 4px 20px rgba(0,0,0,0.08); border: 1px solid #fee2e2; }
    h1 { color: #991b1b; margin-top: 0; font-size: 22px; }
    p { color: #374151; line-height: 1.6; }
    a { display: inline-block; margin-top: 20px; padding: 12px 24px; background: #2d6a4f; color: #fff; text-decoration: none; border-radius: 8px; font-weight: 600; }
  </style>
</head>
<body>
  <div class="card">
    <h1>Verification Failed</h1>
    <p>${err.message}</p>
    <a href="/">Return to LIMETREE</a>
  </div>
</body>
</html>`);
  }
});

/**
 * POST /api/email/verify/confirm
 * Confirm email verification via JSON ({ token } or { email, otp })
 */
router.post('/verify/confirm', (req, res) => {
  try {
    const { token, email, otp } = req.body || {};
    if (email && !isValidEmail(email)) {
      throw new EmailServiceError('A valid "email" address is required.', 400, 'INVALID_EMAIL');
    }

    const result = confirmEmailVerification({ token, email, otp });
    return sendSuccess(res, 200, 'Email address verified successfully.', result);
  } catch (err) {
    return sendError(res, err);
  }
});

/**
 * GET /api/email/templates
 * List all reusable email templates
 */
router.get('/templates', (req, res) => {
  try {
    const templates = listTemplates().map((t) => ({
      ...t,
      variables: JSON.parse(t.variables || '[]'),
      is_active: Boolean(t.is_active),
    }));
    return sendSuccess(res, 200, 'Email templates retrieved.', { templates });
  } catch (err) {
    return sendError(res, err);
  }
});

/**
 * POST /api/email/templates
 * Create or update a reusable email template
 */
router.post('/templates', (req, res) => {
  try {
    const { template_key, name, subject, html_body, text_body, variables, is_active } = req.body || {};
    if (!template_key || !name || !subject || !html_body) {
      throw new EmailServiceError(
        'Fields "template_key", "name", "subject", and "html_body" are required.',
        400,
        'MISSING_TEMPLATE_FIELDS'
      );
    }

    const saved = upsertTemplate({
      template_key: String(template_key).trim(),
      name: String(name).trim(),
      subject: String(subject).trim(),
      html_body: String(html_body),
      text_body: text_body ? String(text_body) : '',
      variables: Array.isArray(variables) ? variables : [],
      is_active: is_active !== undefined ? Boolean(is_active) : true,
    });

    return sendSuccess(res, 200, 'Email template saved successfully.', {
      template: {
        ...saved,
        variables: JSON.parse(saved.variables || '[]'),
        is_active: Boolean(saved.is_active),
      },
    });
  } catch (err) {
    return sendError(res, err);
  }
});

/**
 * GET /api/email/logs
 * Retrieve email delivery logs
 */
router.get('/logs', (req, res) => {
  try {
    const { limit, offset, recipient, status } = req.query;
    const data = getEmailLogs({ limit, offset, recipient, status });
    return sendSuccess(res, 200, 'Email logs retrieved.', data);
  } catch (err) {
    return sendError(res, err);
  }
});

/**
 * GET /api/email/smtp/status
 * Check SMTP connectivity without exposing any credentials
 */
router.get('/smtp/status', async (req, res) => {
  try {
    await verifySmtpConnection();
    return sendSuccess(res, 200, 'SMTP connection verified and ready.', {
      connected: true,
    });
  } catch (err) {
    return sendError(res, err);
  }
});

module.exports = router;
