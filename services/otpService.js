/**
 * Secure OTP & Email Verification Service for LIMETREE
 * - Cryptographically random 6-digit OTPs & 32-byte verification tokens
 * - HMAC-SHA256 hashing + timingSafeEqual verification (never stores plaintext OTPs)
 * - Configurable expiry, max attempts, one-time use, and resend cooldown
 */

const crypto = require('crypto');
const { getDb } = require('../db/database');
const { sendTemplatedEmail, EmailServiceError } = require('./emailService');

function getOtpSecret() {
  return process.env.OTP_SECRET || 'limetree-fallback-secret-set-env-in-prod';
}

function hashValue(rawValue) {
  return crypto
    .createHmac('sha256', getOtpSecret())
    .update(String(rawValue))
    .digest('hex');
}

function safeCompareHash(rawValue, expectedHexHash) {
  if (!rawValue || !expectedHexHash) return false;
  const candidateHex = hashValue(rawValue);
  const bufA = Buffer.from(candidateHex, 'hex');
  const bufB = Buffer.from(expectedHexHash, 'hex');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function generateNumericOtp(digits = 6) {
  const min = Math.pow(10, digits - 1);
  const max = Math.pow(10, digits);
  return String(crypto.randomInt(min, max));
}

function generateVerificationToken() {
  return crypto.randomBytes(32).toString('hex');
}

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

/**
 * Enforce resend cooldown so a user/attacker cannot spam SMTP
 */
function checkResendCooldown(email, purpose, db) {
  const cooldownSeconds = Number(process.env.OTP_RESEND_COOLDOWN_SECONDS || 60);
  if (cooldownSeconds <= 0) return;

  const latest = db
    .prepare(
      `SELECT created_at FROM email_otp
       WHERE email = ? AND purpose = ?
       ORDER BY id DESC LIMIT 1`
    )
    .get(email, purpose);

  if (latest && latest.created_at) {
    // SQLite datetime('now') is UTC 'YYYY-MM-DD HH:MM:SS'
    const createdMs = new Date(latest.created_at.replace(' ', 'T') + 'Z').getTime();
    const elapsedSeconds = (Date.now() - createdMs) / 1000;
    if (elapsedSeconds < cooldownSeconds) {
      const retryAfter = Math.ceil(cooldownSeconds - elapsedSeconds);
      const err = new EmailServiceError(
        `Please wait ${retryAfter} seconds before requesting a new code.`,
        429,
        'OTP_COOLDOWN_ACTIVE'
      );
      err.retryAfter = retryAfter;
      throw err;
    }
  }
}

/**
 * Create & send an OTP email
 */
async function createAndSendOtp({
  email,
  name = 'Customer',
  purpose = 'otp_verification',
  expiryMinutes = null,
}) {
  const normalizedEmail = normalizeEmail(email);
  const db = getDb();

  checkResendCooldown(normalizedEmail, purpose, db);

  const ttlMinutes = Number(expiryMinutes || process.env.OTP_EXPIRY_MINUTES || 10);
  const maxAttempts = Number(process.env.OTP_MAX_ATTEMPTS || 5);
  const otp = generateNumericOtp(6);
  const otpHash = hashValue(otp);
  const expiresAt = new Date(Date.now() + ttlMinutes * 60 * 1000).toISOString();

  // Invalidate any previous unused OTPs for the same email + purpose
  db.prepare(
    `UPDATE email_otp SET is_used = 1 WHERE email = ? AND purpose = ? AND is_used = 0`
  ).run(normalizedEmail, purpose);

  const insertResult = db
    .prepare(
      `INSERT INTO email_otp (email, purpose, otp_hash, max_attempts, expires_at)
       VALUES (?, ?, ?, ?, ?)`
    )
    .run(normalizedEmail, purpose, otpHash, maxAttempts, expiresAt);

  const purposeLabelMap = {
    otp_verification: 'account verification',
    email_verification: 'email verification',
    password_reset: 'password reset',
    login: 'sign-in verification',
  };

  try {
    const mailResult = await sendTemplatedEmail({
      to: normalizedEmail,
      templateKey: 'otp_verification',
      emailType: 'otp',
      variables: {
        name,
        otp,
        expiryMinutes: ttlMinutes,
        purpose: purposeLabelMap[purpose] || purpose.replace(/_/g, ' '),
      },
      metadata: { purpose, otpId: Number(insertResult.lastInsertRowid) },
    });

    return {
      otpId: Number(insertResult.lastInsertRowid),
      email: normalizedEmail,
      purpose,
      expiresAt,
      expiresInMinutes: ttlMinutes,
      messageId: mailResult.messageId,
    };
  } catch (err) {
    // If SMTP delivery failed, mark OTP as used so it doesn't block cooldown or linger
    db.prepare(`DELETE FROM email_otp WHERE id = ?`).run(insertResult.lastInsertRowid);
    throw err;
  }
}

/**
 * Verify an OTP securely
 */
function verifyOtp({ email, otp, purpose = 'otp_verification' }) {
  const normalizedEmail = normalizeEmail(email);
  const cleanOtp = String(otp || '').trim();
  const db = getDb();

  const record = db
    .prepare(
      `SELECT * FROM email_otp
       WHERE email = ? AND purpose = ? AND is_used = 0
       ORDER BY id DESC LIMIT 1`
    )
    .get(normalizedEmail, purpose);

  if (!record) {
    throw new EmailServiceError(
      'No active OTP found for this email. Please request a new code.',
      400,
      'OTP_NOT_FOUND'
    );
  }

  // Check expiry
  if (new Date(record.expires_at).getTime() < Date.now()) {
    db.prepare(`UPDATE email_otp SET is_used = 1 WHERE id = ?`).run(record.id);
    throw new EmailServiceError(
      'This OTP has expired. Please request a new verification code.',
      400,
      'OTP_EXPIRED'
    );
  }

  // Check max attempts
  if (record.attempts >= record.max_attempts) {
    db.prepare(`UPDATE email_otp SET is_used = 1 WHERE id = ?`).run(record.id);
    throw new EmailServiceError(
      'Maximum verification attempts exceeded. Please request a new code.',
      429,
      'OTP_MAX_ATTEMPTS_EXCEEDED'
    );
  }

  const isMatch = safeCompareHash(cleanOtp, record.otp_hash);
  if (!isMatch) {
    const newAttempts = record.attempts + 1;
    const exhausted = newAttempts >= record.max_attempts ? 1 : 0;
    db.prepare(`UPDATE email_otp SET attempts = ?, is_used = ? WHERE id = ?`).run(
      newAttempts,
      exhausted,
      record.id
    );
    const remaining = Math.max(record.max_attempts - newAttempts, 0);
    throw new EmailServiceError(
      remaining > 0
        ? `Invalid OTP code. ${remaining} attempt(s) remaining.`
        : 'Invalid OTP code. Maximum attempts reached; please request a new code.',
      400,
      'OTP_INVALID'
    );
  }

  // Success: mark as used & record verification timestamp
  const verifiedAt = new Date().toISOString();
  db.prepare(`UPDATE email_otp SET is_used = 1, verified_at = ? WHERE id = ?`).run(
    verifiedAt,
    record.id
  );

  return {
    verified: true,
    email: normalizedEmail,
    purpose,
    verifiedAt,
  };
}

/**
 * Create & send an Email Verification email (includes both clickable link token & 6-digit OTP)
 */
async function sendEmailVerification({ email, name = 'Customer', baseUrl = null }) {
  const normalizedEmail = normalizeEmail(email);
  const purpose = 'email_verification';
  const db = getDb();

  checkResendCooldown(normalizedEmail, purpose, db);

  const ttlMinutes = Number(process.env.EMAIL_VERIFY_EXPIRY_MINUTES || 60);
  const maxAttempts = Number(process.env.OTP_MAX_ATTEMPTS || 5);
  const otp = generateNumericOtp(6);
  const token = generateVerificationToken();
  const otpHash = hashValue(otp);
  const tokenHash = hashValue(token);
  const expiresAt = new Date(Date.now() + ttlMinutes * 60 * 1000).toISOString();

  const resolvedBaseUrl = (baseUrl || process.env.APP_BASE_URL || 'http://localhost:3000').replace(/\/+$/, '');
  const verificationUrl = `${resolvedBaseUrl}/api/email/verify/confirm?token=${encodeURIComponent(token)}`;

  db.prepare(
    `UPDATE email_otp SET is_used = 1 WHERE email = ? AND purpose = ? AND is_used = 0`
  ).run(normalizedEmail, purpose);

  const insertResult = db
    .prepare(
      `INSERT INTO email_otp (email, purpose, otp_hash, token_hash, max_attempts, expires_at)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(normalizedEmail, purpose, otpHash, tokenHash, maxAttempts, expiresAt);

  try {
    const mailResult = await sendTemplatedEmail({
      to: normalizedEmail,
      templateKey: 'email_verification',
      emailType: 'verification',
      variables: {
        name,
        otp,
        verificationUrl,
        expiryMinutes: ttlMinutes,
      },
      metadata: { purpose, otpId: Number(insertResult.lastInsertRowid) },
    });

    return {
      verificationId: Number(insertResult.lastInsertRowid),
      email: normalizedEmail,
      expiresAt,
      expiresInMinutes: ttlMinutes,
      messageId: mailResult.messageId,
    };
  } catch (err) {
    db.prepare(`DELETE FROM email_otp WHERE id = ?`).run(insertResult.lastInsertRowid);
    throw err;
  }
}

/**
 * Confirm email verification by either token (link) or email + otp
 */
function confirmEmailVerification({ token = null, email = null, otp = null }) {
  const db = getDb();

  if (token) {
    const tokenHash = hashValue(String(token).trim());
    const record = db
      .prepare(
        `SELECT * FROM email_otp
         WHERE token_hash = ? AND purpose = 'email_verification' AND is_used = 0
         ORDER BY id DESC LIMIT 1`
      )
      .get(tokenHash);

    if (!record) {
      throw new EmailServiceError(
        'Invalid or already used verification link.',
        400,
        'VERIFICATION_TOKEN_INVALID'
      );
    }

    if (new Date(record.expires_at).getTime() < Date.now()) {
      db.prepare(`UPDATE email_otp SET is_used = 1 WHERE id = ?`).run(record.id);
      throw new EmailServiceError(
        'This verification link has expired. Please request a new one.',
        400,
        'VERIFICATION_TOKEN_EXPIRED'
      );
    }

    const verifiedAt = new Date().toISOString();
    db.prepare(`UPDATE email_otp SET is_used = 1, verified_at = ? WHERE id = ?`).run(
      verifiedAt,
      record.id
    );

    return {
      verified: true,
      email: record.email,
      method: 'token',
      verifiedAt,
    };
  }

  if (email && otp) {
    const result = verifyOtp({ email, otp, purpose: 'email_verification' });
    return {
      ...result,
      method: 'otp',
    };
  }

  throw new EmailServiceError(
    'Provide either a verification token or both email and otp.',
    400,
    'MISSING_VERIFICATION_CREDENTIALS'
  );
}

module.exports = {
  createAndSendOtp,
  verifyOtp,
  sendEmailVerification,
  confirmEmailVerification,
};
