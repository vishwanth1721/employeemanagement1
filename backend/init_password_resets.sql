-- Password reset table for OTP-based resets
CREATE TABLE IF NOT EXISTS PasswordResets (
  mail VARCHAR(150) NOT NULL PRIMARY KEY,
  otp VARCHAR(10) NOT NULL,
  expires_at DATETIME NOT NULL
);
