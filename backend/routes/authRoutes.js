const express = require("express");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const db = require("../db");
const crypto = require("crypto");
const nodemailer = require("nodemailer");

const router = express.Router();
const SECRET = "my_secret_key";

// Setup mail transporter if SMTP env vars provided. Fallback to a local
// JSON transport (no external network calls) so sending works offline
// and during development without relying on api.nodemailer.com.
let transporter = null;
async function ensureTransporter() {
  if (transporter) return transporter;
  if (process.env.SMTP_HOST && process.env.SMTP_USER) {
    const port = process.env.SMTP_PORT ? parseInt(process.env.SMTP_PORT) : 587;
    const secure = (process.env.SMTP_SECURE === 'true') || port === 465;
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
    });
    return transporter;
  }

  // Fallback: use nodemailer's jsonTransport which does not require
  // contacting external services. This prints the message payload
  // to the returned `info` object and is safe for offline dev.
  transporter = nodemailer.createTransport({ jsonTransport: true });
  transporter._isJsonTransport = true;
  return transporter;
}

// Helpful note: to use Gmail SMTP in development, set these env vars:
// SMTP_USER=your-email@gmail.com
// SMTP_PASS=your-app-password  (use an app password if your account has 2FA)
// Optionally: SMTP_HOST, SMTP_PORT (465), SMTP_SECURE=true

/* SIGNUP */
router.post("/signup", async (req, res) => {
  const { name, mail, password, role } = req.body;
  const hash = await bcrypt.hash(password, 10);

  db.query(
    "INSERT INTO Users (name, mail, password, role) VALUES (?, ?, ?, ?)",
    [name, mail, hash, role],
    (err) => {
      if (err) return res.status(400).json({ message: "User already exists" });
      res.json({ message: "Signup successful" });
    }
  );
});

/* LOGIN */
router.post("/login", (req, res) => {
  const { mail, password } = req.body;
  console.log('[LOGIN ATTEMPT]', mail);

  db.query(
    "SELECT * FROM Users WHERE mail=?",
    [mail],
    async (err, result) => {
      if (err) {
        console.error('[DB ERROR] login', err);
        return res.status(500).json({ message: 'DB error' });
      }
      if (result.length === 0)
        return res.status(401).json({ message: "Invalid credentials" });

      const user = result[0];
      const match = await bcrypt.compare(password, user.password);

      if (!match)
        return res.status(401).json({ message: "Invalid credentials" });

      const token = jwt.sign(
        { id: user.user_id, role: user.role },
        SECRET,
        { expiresIn: "1h" }
      );

      res.json({ token, role: user.role, name: user.name });
    }
  );
});

/* FORGOT PASSWORD - simple reset by email (for demo) */
router.post("/forgot", async (req, res) => {
  const { mail, newPassword } = req.body;
  if (!mail || !newPassword)
    return res.status(400).json({ message: "Missing fields" });

  const hash = await bcrypt.hash(newPassword, 10);

  db.query(
    "UPDATE Users SET password=? WHERE mail=?",
    [hash, mail],
    (err, result) => {
      if (err) return res.status(500).json({ message: "DB error" });
      if (result.affectedRows === 0)
        return res.status(404).json({ message: "Email not found" });
      res.json({ message: "Password reset successful" });
    }
  );
});

/* REQUEST RESET - generate a JWT reset token and send via email */
router.post("/request-reset", async (req, res) => {
  const { mail } = req.body;
  if (!mail) return res.status(400).json({ message: "Missing mail" });

  // Ensure user exists before sending token
  db.query('SELECT * FROM Users WHERE mail=?', [mail], async (err, results) => {
    if (err) return res.status(500).json({ message: 'DB error' });
    if (!results || results.length === 0) return res.status(200).json({ message: 'OTP sent if email exists' });

    const payload = { mail, purpose: 'password-reset' };
    // short lived token (15 min)
    const token = jwt.sign(payload, SECRET, { expiresIn: '15m' });

    try {
      const t = await ensureTransporter();
      const mailOptions = {
        from: process.env.SMTP_FROM || (t.options && t.options.auth && t.options.auth.user) || 'no-reply@example.com',
        to: mail,
        subject: 'Password reset token',
        text: `Use this token to reset your password: ${token}\nIt expires in 15 minutes.`
      };

      const info = await t.sendMail(mailOptions);

      if (t._isEthereal && info && info.messageId) {
        console.log('Preview URL:', nodemailer.getTestMessageUrl(info));
      }

      return res.json({ message: 'Reset token sent' });
    } catch (mailErr) {
      console.error('[MAIL ERROR]', mailErr);
      return res.status(500).json({ message: 'Failed to send reset email' });
    }
  });
});

/* REQUEST OTP - send a numeric OTP and store it with expiry */
router.post('/request-otp', async (req, res) => {
  const { mail } = req.body;
  if (!mail) return res.status(400).json({ message: 'Missing mail' });

  // Ensure user exists before sending OTP
  db.query('SELECT * FROM Users WHERE mail=?', [mail], async (err, results) => {
    if (err) return res.status(500).json({ message: 'DB error' });
    if (!results || results.length === 0) return res.status(200).json({ message: 'OTP sent if email exists' });

    // generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
    const expiresAtSql = expiresAt.toISOString().slice(0, 19).replace('T', ' ');

    try {
      // upsert into PasswordResets
      db.query(
        'REPLACE INTO PasswordResets (mail, otp, expires_at) VALUES (?, ?, ?)',
        [mail, otp, expiresAtSql],
        async (dbErr) => {
          if (dbErr) {
            console.error('[DB ERROR] saving OTP', dbErr);
            return res.status(500).json({ message: 'DB error' });
          }

          try {
            const t = await ensureTransporter();
            const mailOptions = {
              from: process.env.SMTP_FROM || (t.options && t.options.auth && t.options.auth.user) || 'no-reply@example.com',
              to: mail,
              subject: 'Your password reset code',
              text: `Your password reset code is: ${otp}\nIt expires in 15 minutes.`
            };

            const info = await t.sendMail(mailOptions);

            // log preview URL or message when using jsonTransport
            if (t._isJsonTransport) {
              console.log('[MAIL JSON]', info);
            }

            return res.json({ message: 'OTP sent' });
          } catch (mailErr) {
            console.error('[MAIL ERROR]', mailErr);
            return res.status(500).json({ message: 'Failed to send OTP email' });
          }
        }
      );
    } catch (ex) {
      console.error('[ERROR] request-otp', ex);
      return res.status(500).json({ message: 'Server error' });
    }
  });
});

/* VERIFY OTP - check whether provided OTP is valid */
router.post('/verify-otp', (req, res) => {
  const { mail, otp } = req.body;
  if (!mail || !otp) return res.status(400).json({ message: 'Missing fields' });

  db.query('SELECT * FROM PasswordResets WHERE mail=?', [mail], (err, results) => {
    if (err) return res.status(500).json({ message: 'DB error' });
    if (!results || results.length === 0) return res.status(400).json({ message: 'Invalid or expired OTP' });

    const row = results[0];
    const now = new Date();
    const expires = new Date(row.expires_at);
    if (now > expires) return res.status(400).json({ message: 'Invalid or expired OTP' });
    if (row.otp !== otp) return res.status(400).json({ message: 'Invalid or expired OTP' });

    return res.json({ valid: true });
  });
});

/* RESET WITH OTP - verify OTP and set new password */
router.post('/reset-with-otp', async (req, res) => {
  const { mail, otp, newPassword } = req.body;
  if (!mail || !otp || !newPassword) return res.status(400).json({ message: 'Missing fields' });

  db.query('SELECT * FROM PasswordResets WHERE mail=?', [mail], async (err, results) => {
    if (err) return res.status(500).json({ message: 'DB error' });
    if (!results || results.length === 0) return res.status(400).json({ message: 'Invalid or expired OTP' });

    const row = results[0];
    const now = new Date();
    const expires = new Date(row.expires_at);
    if (now > expires) return res.status(400).json({ message: 'Invalid or expired OTP' });
    if (row.otp !== otp) return res.status(400).json({ message: 'Invalid or expired OTP' });

    try {
      const hash = await bcrypt.hash(newPassword, 10);
      db.query('UPDATE Users SET password=? WHERE mail=?', [hash, mail], (uErr, result) => {
        if (uErr) return res.status(500).json({ message: 'DB error' });
        // remove the used OTP
        db.query('DELETE FROM PasswordResets WHERE mail=?', [mail], () => {});
        return res.json({ message: 'Password reset successful' });
      });
    } catch (ex) {
      console.error('[ERROR] reset-with-otp', ex);
      return res.status(500).json({ message: 'Server error' });
    }
  });
});

/* RESET PASSWORD using OTP */
/* RESET PASSWORD using JWT reset token */
router.post('/reset-token', async (req, res) => {
  const { token, newPassword } = req.body;
  if (!token || !newPassword) return res.status(400).json({ message: 'Missing fields' });

  try {
    const payload = jwt.verify(token, SECRET);
    if (!payload || payload.purpose !== 'password-reset') return res.status(400).json({ message: 'Invalid token' });

    const mail = payload.mail;
    const hash = await bcrypt.hash(newPassword, 10);
    db.query('UPDATE Users SET password=? WHERE mail=?', [hash, mail], (err, result) => {
      if (err) return res.status(500).json({ message: 'DB error' });
      if (result.affectedRows === 0) return res.status(404).json({ message: 'Email not found' });

      // Optionally return an auth token so the user is logged in after reset
      const tokenLogin = jwt.sign({ id: result.insertId || 0, role: 'User' }, SECRET, { expiresIn: '1h' });
      res.json({ message: 'Password reset successful', token: tokenLogin });
    });
  } catch (err) {
    return res.status(400).json({ message: 'Invalid or expired token' });
  }
});

module.exports = router;

// DEV: endpoint to verify transporter and send a simple test email
router.post('/dev-test-mail', async (req, res) => {
  const { to } = req.body || {};
  try {
    const t = await ensureTransporter();
    // verify connection/auth
    await t.verify();

    const mailOptions = {
      from: process.env.SMTP_FROM || (t.options && t.options.auth && t.options.auth.user) || 'no-reply@example.com',
      to: to || process.env.SMTP_USER,
      subject: 'Dev test email',
      text: 'This is a test email from the backend to verify SMTP settings.'
    };

    const info = await t.sendMail(mailOptions);
    console.log('[DEV MAIL SENT]', info);
    return res.json({ message: 'Test email sent', info });
  } catch (err) {
    console.error('[DEV MAIL ERROR]', err);
    return res.status(500).json({ message: 'DEV MAIL ERROR', error: err && err.message });
  }
});
