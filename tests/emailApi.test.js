/**
 * Integration & Security Tests for LIMETREE Email Sending API
 */

const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const fs = require('node:fs');

// Use an isolated temporary SQLite database for tests
const tmpDbPath = path.join(os.tmpdir(), `limetree-email-test-${Date.now()}.db`);
process.env.DB_PATH = tmpDbPath;
process.env.OTP_SECRET = 'test-otp-secret-key';
process.env.OTP_RESEND_COOLDOWN_SECONDS = '60';
process.env.OTP_EXPIRY_MINUTES = '10';

const app = require('../server');
const { getDb, closeDatabase } = require('../db/database');
const { setTransporter } = require('../services/emailService');

let server;
let baseUrl;
const sentMailCapture = [];

function createMockTransporter() {
  return {
    async verify() {
      return true;
    },
    async sendMail(mailOptions) {
      sentMailCapture.push(mailOptions);
      return { messageId: `<mock-${Date.now()}@limetree.test>` };
    },
  };
}

async function requestJson(method, urlPath, body = null, headers = {}) {
  const res = await fetch(`${baseUrl}${urlPath}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = { raw: text };
  }
  return { status: res.status, headers: res.headers, body: json };
}

test.before(async () => {
  setTransporter(createMockTransporter());
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  baseUrl = `http://127.0.0.1:${addr.port}`;
});

test.after(async () => {
  setTransporter(null);
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  closeDatabase();
  for (const suffix of ['', '-wal', '-shm']) {
    const f = `${tmpDbPath}${suffix}`;
    if (fs.existsSync(f)) {
      fs.unlinkSync(f);
    }
  }
});

test('Existing Limetree APIs remain intact', async () => {
  const health = await requestJson('GET', '/api/health');
  assert.equal(health.status, 200);
  assert.equal(health.body.status, 'ok');
  assert.equal(health.body.brand, 'LIMETREE');

  const businesses = await requestJson('GET', '/api/businesses');
  assert.equal(businesses.status, 200);
  assert.ok(businesses.body['riyaa-trends']);

  const payment = await requestJson('POST', '/api/payments/verify-signature', {
    paymentId: 'pay_123',
    orderId: 'ord_123',
    signature: 'sig_123',
  });
  assert.equal(payment.status, 200);
  assert.equal(payment.body.verified, true);
});

test('Sensitive backend files and .env are never exposed via static middleware', async () => {
  for (const blockedPath of ['/.env', '/db/database.js', '/services/emailService.js', '/routes/emailRoutes.js']) {
    const res = await fetch(`${baseUrl}${blockedPath}`);
    assert.equal(res.status, 404, `Expected 404 for ${blockedPath}`);
  }
});

test('Database tables and default HTML templates are initialized', async () => {
  const db = getDb();
  const tables = db
    .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name IN ('email_logs','email_otp','email_templates')")
    .all()
    .map((r) => r.name)
    .sort();

  assert.deepEqual(tables, ['email_logs', 'email_otp', 'email_templates']);

  const res = await requestJson('GET', '/api/email/templates');
  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);
  const keys = res.body.data.templates.map((t) => t.template_key);
  assert.ok(keys.includes('otp_verification'));
  assert.ok(keys.includes('email_verification'));
  assert.ok(keys.includes('general_notification'));
  assert.ok(keys.includes('order_confirmation'));
});

test('Send custom HTML email and templated email, and record email_logs', async () => {
  const customRes = await requestJson('POST', '/api/email/send', {
    to: 'customer@example.com',
    subject: 'Welcome to Limetree',
    heading: 'Welcome!',
    message: 'Thanks for joining Limetree.',
    name: 'Aarav',
  });
  assert.equal(customRes.status, 200);
  assert.equal(customRes.body.success, true);
  assert.ok(customRes.body.data.messageId);

  const tplRes = await requestJson('POST', '/api/email/send', {
    to: 'customer@example.com',
    templateKey: 'order_confirmation',
    variables: {
      name: 'Aarav',
      orderId: 'LT-9001',
      businessName: 'Glow Home',
      totalAmount: '₹1,499',
      orderUrl: 'http://localhost:3000/orders.html',
    },
  });
  assert.equal(tplRes.status, 200);
  assert.equal(tplRes.body.success, true);

  const logsRes = await requestJson('GET', '/api/email/logs?recipient=customer@example.com');
  assert.equal(logsRes.status, 200);
  assert.equal(logsRes.body.data.total, 2);
  assert.equal(logsRes.body.data.logs[0].status, 'sent');
});

test('OTP generation, hashing, cooldown, wrong attempt tracking, and verification', async () => {
  sentMailCapture.length = 0;

  const sendRes = await requestJson('POST', '/api/email/otp/send', {
    email: 'otpuser@example.com',
    name: 'Priya',
    purpose: 'login',
  });
  assert.equal(sendRes.status, 200);
  assert.equal(sendRes.body.success, true);

  // Extract 6-digit OTP from the captured email text
  const lastMail = sentMailCapture[sentMailCapture.length - 1];
  const otpMatch = lastMail.text.match(/\b(\d{6})\b/);
  assert.ok(otpMatch, 'OTP should be present in email text');
  const otp = otpMatch[1];

  // Ensure plaintext OTP is NOT stored in email_otp table
  const db = getDb();
  const row = db
    .prepare('SELECT otp_hash FROM email_otp WHERE email = ? ORDER BY id DESC LIMIT 1')
    .get('otpuser@example.com');
  assert.notEqual(row.otp_hash, otp);
  assert.equal(row.otp_hash.length, 64); // SHA-256 hex

  // Cooldown check
  const cooldownRes = await requestJson('POST', '/api/email/otp/send', {
    email: 'otpuser@example.com',
    purpose: 'login',
  });
  assert.equal(cooldownRes.status, 429);
  assert.equal(cooldownRes.body.code, 'OTP_COOLDOWN_ACTIVE');

  // Wrong OTP attempt
  const wrongRes = await requestJson('POST', '/api/email/otp/verify', {
    email: 'otpuser@example.com',
    otp: '000000',
    purpose: 'login',
  });
  assert.equal(wrongRes.status, 400);
  assert.equal(wrongRes.body.code, 'OTP_INVALID');

  // Correct OTP
  const verifyRes = await requestJson('POST', '/api/email/otp/verify', {
    email: 'otpuser@example.com',
    otp,
    purpose: 'login',
  });
  assert.equal(verifyRes.status, 200);
  assert.equal(verifyRes.body.data.verified, true);

  // Reuse should fail
  const reuseRes = await requestJson('POST', '/api/email/otp/verify', {
    email: 'otpuser@example.com',
    otp,
    purpose: 'login',
  });
  assert.equal(reuseRes.status, 400);
  assert.equal(reuseRes.body.code, 'OTP_NOT_FOUND');
});

test('Expired OTP is rejected with OTP_EXPIRED', async () => {
  const db = getDb();
  const pastIso = new Date(Date.now() - 60_000).toISOString();
  db.prepare(
    `INSERT INTO email_otp (email, purpose, otp_hash, max_attempts, expires_at)
     VALUES (?, 'otp_verification', 'deadbeef', 5, ?)`
  ).run('expired@example.com', pastIso);

  const res = await requestJson('POST', '/api/email/otp/verify', {
    email: 'expired@example.com',
    otp: '123456',
  });
  assert.equal(res.status, 400);
  assert.equal(res.body.code, 'OTP_EXPIRED');
});

test('Email verification link flow works and is single-use', async () => {
  sentMailCapture.length = 0;

  const sendRes = await requestJson('POST', '/api/email/verify/send', {
    email: 'verify@example.com',
    name: 'Kiran',
  });
  assert.equal(sendRes.status, 200);

  const lastMail = sentMailCapture[sentMailCapture.length - 1];
  const tokenMatch = lastMail.text.match(/token=([a-f0-9]{64})/);
  assert.ok(tokenMatch, 'Verification token URL should be present in email');
  const token = tokenMatch[1];

  const confirmRes = await requestJson('GET', `/api/email/verify/confirm?token=${token}`);
  assert.equal(confirmRes.status, 200);
  assert.equal(confirmRes.body.data.verified, true);
  assert.equal(confirmRes.body.data.email, 'verify@example.com');

  // Reusing link fails
  const secondRes = await requestJson('GET', `/api/email/verify/confirm?token=${token}`);
  assert.equal(secondRes.status, 400);
  assert.equal(secondRes.body.code, 'VERIFICATION_TOKEN_INVALID');
});

test('Placeholder SMTP credentials return 503 SMTP_NOT_CONFIGURED and log failure safely', async () => {
  setTransporter(null);
  process.env.SMTP_USER = 'your-email@gmail.com';
  process.env.SMTP_PASS = 'your-16-char-app-password';

  const res = await requestJson('POST', '/api/email/send', {
    to: 'failtest@example.com',
    subject: 'Should fail cleanly',
    message: 'Testing unconfigured SMTP',
  });

  assert.equal(res.status, 503);
  assert.equal(res.body.success, false);
  assert.equal(res.body.code, 'SMTP_NOT_CONFIGURED');

  // Restore mock transporter
  setTransporter(createMockTransporter());
});
