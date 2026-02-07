# TODO: Fix Forgot Password OTP Verification

## Steps to Complete
- [ ] Update `requestOtp` function in `frontend/src/Login.jsx` to call `/auth/request-otp` instead of `/auth/request-reset`
- [ ] Update `doReset` function in `frontend/src/Login.jsx` to call `/auth/reset-with-otp` instead of `/auth/reset-token`, passing `mail`, `otp`, and `newPassword` in the request body
- [ ] Verify that the backend SMTP configuration is set up (ensure environment variables like SMTP_HOST, SMTP_USER, etc. are configured for email sending)
- [ ] Test the forgot password flow to ensure OTP is sent via email and verification works

## Notes
- Backend already implements OTP endpoints with SMTP support (falls back to jsonTransport if no SMTP env vars).
- No backend changes needed; only frontend API calls need updating.
