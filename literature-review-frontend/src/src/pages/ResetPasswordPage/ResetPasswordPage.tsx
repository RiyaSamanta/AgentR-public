// pages/ResetPasswordPage/ResetPasswordPage.tsx
import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AuthService } from '../../services/auth.service';
import '../LandingPage/Landing.css';

function EyeIcon({ visible }: { visible: boolean }) {
  return visible ? (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
      <line x1="1" y1="1" x2="23" y2="23"/>
    </svg>
  ) : (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
      <circle cx="12" cy="12" r="3"/>
    </svg>
  );
}

function BookIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
    </svg>
  );
}

export const ResetPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const [newPassword, setNewPassword]         = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors]                   = useState<{ newPassword?: string; confirmPassword?: string; general?: string }>({});
  const [isLoading, setIsLoading]             = useState(false);
  const [success, setSuccess]                 = useState(false);
  const [showNew, setShowNew]                 = useState(false);
  const [showCfm, setShowCfm]                 = useState(false);

  const validate = () => {
    const e: typeof errors = {};
    if (!newPassword) e.newPassword = 'Password is required';
    else if (newPassword.length < 8) e.newPassword = 'At least 8 characters';
    if (!confirmPassword) e.confirmPassword = 'Please confirm your password';
    else if (newPassword !== confirmPassword) e.confirmPassword = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setIsLoading(true); setErrors({});
    try {
      await AuthService.resetPassword(token!, newPassword);
      setSuccess(true);
      setTimeout(() => navigate('/'), 2500);
    } catch (error) {
      setErrors({ general: error instanceof Error ? error.message : 'Link may be invalid or expired.' });
    } finally { setIsLoading(false); }
  };

  return (
    <div className="lp" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      {/* Grain overlay inherited from .lp::after */}

      {/* Nav */}
      <nav className="lp-nav" style={{ position: 'relative', borderBottom: '1px solid var(--border-sub)', background: 'rgba(8,8,14,0.92)', backdropFilter: 'blur(20px)' }}>
        <div className="lp-logo" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
          <div className="lp-logo-mark" style={{ color: '#06060C' }}><BookIcon /></div>
          Paper Agent
        </div>
      </nav>

      {/* Centered card */}
      <main style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '3rem 1.5rem', position: 'relative' }}>
        {/* Background glow */}
        <div style={{
          position: 'fixed', inset: 0, pointerEvents: 'none',
          background: 'radial-gradient(ellipse 60% 50% at 50% 40%, rgba(200,168,75,0.07) 0%, transparent 65%)',
        }} />

        <div style={{ width: '100%', maxWidth: '420px', position: 'relative', zIndex: 1 }}>

          {/* Invalid token */}
          {!token && (
            <div className="lp-hero-auth" style={{ animation: 'lpFadeUp 0.6s ease both' }}>
              <div className="lp-auth-accent" />
              <div className="lp-auth-form">
                <div className="lp-auth-welcome">
                  <p className="lp-auth-title">Invalid link</p>
                  <p className="lp-auth-sub">This password reset link is missing or malformed</p>
                </div>
                <div className="lp-auth-banner err">
                  No reset token found. Please request a new password reset link.
                </div>
                <p className="lp-auth-switch">
                  <button type="button" onClick={() => navigate('/')}>← Back to home</button>
                </p>
              </div>
            </div>
          )}

          {/* Success state */}
          {token && success && (
            <div className="lp-hero-auth" style={{ animation: 'lpFadeUp 0.6s ease both' }}>
              <div className="lp-auth-accent" />
              <div className="lp-auth-form">
                <div className="lp-auth-welcome">
                  <p className="lp-auth-title">Password updated</p>
                  <p className="lp-auth-sub">You're all set — redirecting you now</p>
                </div>
                <div className="lp-auth-banner ok">
                  Your password has been reset successfully. Redirecting to sign in…
                </div>
                <p className="lp-auth-switch">
                  <button type="button" onClick={() => navigate('/')}>Go now →</button>
                </p>
              </div>
            </div>
          )}

          {/* Reset form */}
          {token && !success && (
            <div className="lp-hero-auth" style={{ animation: 'lpFadeUp 0.6s ease both' }}>
              <div className="lp-auth-accent" />
              <form className="lp-auth-form" onSubmit={handleSubmit} noValidate>
                <div className="lp-auth-welcome">
                  <p className="lp-auth-title">Set new password</p>
                  <p className="lp-auth-sub">Choose a strong password for your account</p>
                </div>

                {errors.general && <div className="lp-auth-banner err">{errors.general}</div>}

                <div className="lp-auth-field">
                  <label>New Password</label>
                  <div className={`lp-auth-input-wrap${errors.newPassword ? ' err' : ''}`}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                      <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                    </svg>
                    <input type={showNew ? 'text' : 'password'} placeholder="Min 8 characters" value={newPassword}
                      onChange={e => setNewPassword(e.target.value)} autoComplete="new-password"/>
                    <button type="button" className="lp-auth-eye" onClick={() => setShowNew(v => !v)} tabIndex={-1}>
                      <EyeIcon visible={showNew} />
                    </button>
                  </div>
                  {errors.newPassword && <span className="lp-auth-err">{errors.newPassword}</span>}
                </div>

                <div className="lp-auth-field">
                  <label>Confirm Password</label>
                  <div className={`lp-auth-input-wrap${errors.confirmPassword ? ' err' : ''}`}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                      <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                    </svg>
                    <input type={showCfm ? 'text' : 'password'} placeholder="Repeat password" value={confirmPassword}
                      onChange={e => setConfirmPassword(e.target.value)} autoComplete="new-password"/>
                    <button type="button" className="lp-auth-eye" onClick={() => setShowCfm(v => !v)} tabIndex={-1}>
                      <EyeIcon visible={showCfm} />
                    </button>
                  </div>
                  {errors.confirmPassword && <span className="lp-auth-err">{errors.confirmPassword}</span>}
                </div>

                <button type="submit" className="btn-auth-submit" disabled={isLoading}>
                  {isLoading ? 'Updating…' : 'Reset Password →'}
                </button>

                <p className="lp-auth-switch">
                  <button type="button" onClick={() => navigate('/')}>← Back to home</button>
                </p>
              </form>
            </div>
          )}

        </div>
      </main>

      {/* Footer */}
      <footer className="lp-footer" style={{ justifyContent: 'center' }}>
        <div className="lp-foot-copy">© 2025 Paper Agent. All rights reserved.</div>
      </footer>
    </div>
  );
};

ResetPasswordPage.displayName = 'ResetPasswordPage';
