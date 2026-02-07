import { useState } from "react";
import "./login.css";

function Login({ setUser, goSignup }) {
  const [show, setShow] = useState(false);
  const [form, setForm] = useState({ mail: "", password: "" });
  const [error, setError] = useState("");

  // Forgot password flow
  const [forgotMode, setForgotMode] = useState(false);
  const [forgotStep, setForgotStep] = useState(1); // 1 = enter email, 2 = enter otp+newpass
  const [forgotMail, setForgotMail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [fpMessage, setFpMessage] = useState("");

  const login = (e) => {
    e.preventDefault();

    fetch("http://localhost:3001/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    })
      .then(async res => {
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.token) {
          localStorage.setItem("token", data.token);
          setUser(data);
        } else {
          setError(data.message || "Login failed ❌");
        }
      })
      .catch(() => setError('Network error'));
  };

  const requestOtp = async () => {
    if (!forgotMail) return setFpMessage('Enter an email');
    setFpMessage('Sending OTP...');
    const res = await fetch('http://localhost:3001/auth/request-otp', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mail: forgotMail })
    });
    if (res.ok) {
      setFpMessage('OTP sent — check email or console');
      setForgotStep(2);
    } else {
      const j = await res.json().catch(() => ({}));
      setFpMessage(j.message || 'Failed to send OTP');
    }
  };

  const doReset = async () => {
    if (!otp || !newPassword) return setFpMessage('Enter OTP and new password');
    setFpMessage('Resetting password...');
    const res = await fetch('http://localhost:3001/auth/reset-with-otp', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mail: forgotMail, otp, newPassword })
    });
    if (res.ok) {
      // after successful reset, attempt to login automatically
      const j = await res.json();
      setFpMessage('Password reset successful ✅ Logging in...');
      // try login using email and new password
      const loginRes = await fetch('http://localhost:3001/auth/login', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mail: forgotMail, password: newPassword })
      });
      const loginData = await loginRes.json().catch(() => ({}));
      if (loginData && loginData.token) {
        localStorage.setItem('token', loginData.token);
        localStorage.setItem('role', loginData.role || 'User');
        localStorage.setItem('name', loginData.name || '');
        setUser(loginData);
      }
      setTimeout(() => { setForgotMode(false); setForgotStep(1); setFpMessage(''); }, 1200);
    } else {
      const j = await res.json().catch(() => ({}));
      setFpMessage(j.message || 'Reset failed');
    }
  };

  return (
    <div className="login-container">
      <div className={`cat ${show ? "hide-eyes" : ""}`}>
        <div className="ear left" />
        <div className="ear right" />
        <div className="eye-left" />
        <div className="eye-right" />
        <div className="paw" />
      </div>

      <form onSubmit={login}>
        <h2>Login</h2>

        <input
          type="email"
          className="input-field"
          placeholder="Email"
          value={form.mail}
          onChange={e => setForm({ ...form, mail: e.target.value })}
        />

        <div className="password-wrap">
          <input
            type={show ? "text" : "password"}
            className="input-field"
            placeholder="Password"
            value={form.password}
            onChange={e => setForm({ ...form, password: e.target.value })}
          />
          <button
            type="button"
            className="eye-btn"
            onClick={() => setShow(!show)}
            aria-label={show ? 'Hide password' : 'Show password'}
          >
            {show ? '🙈' : '👁️'}
          </button>
        </div>

        {error && <p style={{ color: "red" }}>{error}</p>}

        <button>Login</button>

        <p>
          New user?{' '}
          <span
            style={{ color: 'blue', cursor: 'pointer' }}
            onClick={goSignup}
          >
            Sign up
          </span>
        </p>

        <p>
          <span
            style={{ color: 'blue', cursor: 'pointer' }}
            onClick={() => { setForgotMode(true); setForgotStep(1); setForgotMail(form.mail || ''); setFpMessage(''); }}
          >
            Forgot password?
          </span>
        </p>

        {forgotMode && (
          <div className="forgot-panel">
            {forgotStep === 1 ? (
              <>
                <p>Enter your account email to receive an OTP.</p>
                <input className="input-field" placeholder="Email" value={forgotMail} onChange={e => setForgotMail(e.target.value)} />
                <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                  <button type="button" className="btn primary" onClick={requestOtp}>Send OTP</button>
                  <button type="button" className="btn" onClick={() => setForgotMode(false)}>Cancel</button>
                </div>
              </>
            ) : (
              <>
                <p>Enter OTP and your new password.</p>
                <input className="input-field" placeholder="OTP" value={otp} onChange={e => setOtp(e.target.value)} />
                <input className="input-field" placeholder="New password" type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} />
                <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                  <button type="button" className="btn primary" onClick={doReset}>Reset Password</button>
                  <button type="button" className="btn" onClick={() => { setForgotMode(false); setForgotStep(1); }}>Close</button>
                </div>
              </>
            )}
            {fpMessage && <p style={{ color: '#374151' }}>{fpMessage}</p>}
          </div>
        )}
      </form>
    </div>
  );
}

export default Login;
