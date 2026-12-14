import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { CHILLMOUNT_LOGO } from '../../constants/assets';
import { authService } from '../../services/authService';
import {
  ShieldCheck,
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  Mail,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ArrowLeft,
  KeyRound,
  Shield,
  Briefcase,
} from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  // Mode: 'login' | 'forgot'
  const [mode, setMode] = useState<'login' | 'forgot'>('login');

  // Login form state
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Forgot password state
  const [forgotInput, setForgotInput] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotSuccess, setForgotSuccess] = useState<string | null>(null);
  const [forgotError, setForgotError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage(null);

    try {
      await login(username.trim(), password);
      navigate('/dashboard/overview');
    } catch (err: any) {
      setErrorMessage(err?.message || 'Invalid username or password. Valid roles: admin/admin or Manager/Manager');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickFill = (u: string, p: string) => {
    setUsername(u);
    setPassword(p);
    setErrorMessage(null);
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotLoading(true);
    setForgotError(null);
    setForgotSuccess(null);

    try {
      const res = await authService.forgotPassword(forgotInput.trim());
      setForgotSuccess(res.message || 'Password recovery instructions sent to your registered Gmail address.');
    } catch (err: any) {
      setForgotError(err?.message || 'Failed to dispatch recovery email. Please check server Gmail settings.');
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <div
      className="min-vh-100 d-flex align-items-center justify-content-center p-3 position-relative"
      style={{
        background: `
          linear-gradient(135deg, rgba(15, 23, 42, 0.88) 0%, rgba(30, 41, 59, 0.85) 50%, rgba(15, 23, 42, 0.92) 100%),
          url('https://images.unsplash.com/photo-1501443762994-82bd5dace89a?auto=format&fit=crop&w=1920&q=80') center/cover no-repeat
        `,
        backgroundColor: '#0f172a',
      }}
    >
      {/* Decorative ambient gold glow */}
      <div
        className="position-absolute rounded-circle pointer-events-none"
        style={{
          width: 480,
          height: 480,
          background: 'radial-gradient(circle, rgba(212, 175, 55, 0.15) 0%, rgba(212, 175, 55, 0) 70%)',
          top: '10%',
          right: '15%',
          filter: 'blur(40px)',
          pointerEvents: 'none',
        }}
      />
      <div
        className="position-absolute rounded-circle pointer-events-none"
        style={{
          width: 400,
          height: 400,
          background: 'radial-gradient(circle, rgba(59, 130, 246, 0.12) 0%, rgba(59, 130, 246, 0) 70%)',
          bottom: '10%',
          left: '10%',
          filter: 'blur(50px)',
          pointerEvents: 'none',
        }}
      />

      <div className="container" style={{ maxWidth: 480, zIndex: 10 }}>
        {/* Brand Header */}
        <div className="text-center mb-4">
          <div
            className="d-inline-flex p-1 rounded-circle shadow-lg mb-3"
            style={{
              background: '#090d16',
              border: '2.5px solid #d4af37',
              boxShadow: '0 0 25px rgba(212, 175, 55, 0.4)',
            }}
          >
            <img
              src={CHILLMOUNT_LOGO}
              alt="Chillmount"
              className="rounded-circle"
              style={{ width: 92, height: 92, objectFit: 'cover' }}
            />
          </div>
          <h2 className="fw-bold text-white mb-1 tracking-wide" style={{ letterSpacing: '0.5px' }}>
            Mountain Enterprises
          </h2>
          <p className="text-white-50 small mb-0">
            Chillmount Ice Cream • Business Management System
          </p>
          <div className="d-flex align-items-center justify-content-center gap-2 mt-2">
            <span className="badge text-warning border border-warning-subtle bg-dark bg-opacity-50 small px-2 py-1">
              Chill • Treat • Repeat
            </span>
          </div>
        </div>

        {/* Card */}
        <div
          className="card border-0 shadow-lg rounded-4 overflow-hidden"
          style={{
            backdropFilter: 'blur(16px)',
            backgroundColor: 'rgba(255, 255, 255, 0.96)',
            boxShadow: '0 20px 40px rgba(0, 0, 0, 0.35)',
          }}
        >
          {mode === 'login' ? (
            /* Sign In Mode */
            <div className="card-body p-4 p-sm-5">
              <div className="d-flex align-items-center justify-content-between mb-4">
                <div>
                  <h4 className="fw-bold text-dark mb-1">Sign In</h4>
                  <p className="text-muted small mb-0">Enter your credentials to access the ERP</p>
                </div>
                <div className="p-2 rounded-circle bg-light border text-primary">
                  <KeyRound size={20} />
                </div>
              </div>

              {errorMessage && (
                <div className="alert alert-danger d-flex align-items-center gap-2 py-2 small shadow-sm mb-4" role="alert">
                  <AlertCircle size={16} className="text-danger flex-shrink-0" />
                  <div>{errorMessage}</div>
                </div>
              )}

              <form onSubmit={handleLogin}>
                {/* Username */}
                <div className="mb-3">
                  <label className="form-label small fw-semibold text-secondary">
                    Username or Email
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-light border-end-0 text-muted">
                      <User size={16} />
                    </span>
                    <input
                      type="text"
                      className="form-control border-start-0 ps-0"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="admin or Manager"
                      required
                      autoComplete="username"
                    />
                  </div>
                </div>

                {/* Password */}
                <div className="mb-3">
                  <div className="d-flex align-items-center justify-content-between mb-1">
                    <label className="form-label small fw-semibold text-secondary mb-0">
                      Password
                    </label>
                    <button
                      type="button"
                      className="btn btn-link p-0 text-decoration-none small text-primary fw-medium"
                      style={{ fontSize: '0.8rem' }}
                      onClick={() => {
                        setForgotInput(username);
                        setForgotSuccess(null);
                        setForgotError(null);
                        setMode('forgot');
                      }}
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="input-group">
                    <span className="input-group-text bg-light border-end-0 text-muted">
                      <Lock size={16} />
                    </span>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      className="form-control border-start-0 border-end-0 ps-0"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter password"
                      required
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      className="btn btn-light border border-start-0 text-muted"
                      onClick={() => setShowPassword(!showPassword)}
                      title={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  className="btn btn-primary w-100 py-2 fw-semibold d-flex align-items-center justify-content-center gap-2 shadow-sm mt-4"
                  disabled={loading}
                >
                  {loading ? (
                    <span className="spinner-border spinner-border-sm" role="status" />
                  ) : (
                    <>
                      <span>Sign In to System</span>
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </form>

              {/* Quick Role Selection Chips */}
              <div className="mt-4 pt-3 border-top">
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <span className="small text-muted fw-semibold" style={{ fontSize: '0.75rem' }}>
                    QUICK ROLE CREDENTIALS
                  </span>
                  <Sparkles size={12} className="text-warning" />
                </div>
                <div className="row g-2">
                  <div className="col-6">
                    <button
                      type="button"
                      className={`btn w-100 text-start p-2 rounded-3 border d-flex flex-column transition-all ${
                        username === 'admin'
                          ? 'border-danger bg-danger-subtle text-danger'
                          : 'border-light-subtle bg-light text-dark'
                      }`}
                      onClick={() => handleQuickFill('admin', 'admin')}
                    >
                      <div className="d-flex align-items-center gap-1 small fw-bold">
                        <Shield size={13} className="text-danger" />
                        <span>Admin</span>
                      </div>
                      <span className="text-muted extra-small" style={{ fontSize: '0.7rem' }}>
                        admin / admin
                      </span>
                    </button>
                  </div>

                  <div className="col-6">
                    <button
                      type="button"
                      className={`btn w-100 text-start p-2 rounded-3 border d-flex flex-column transition-all ${
                        username === 'Manager'
                          ? 'border-primary bg-primary-subtle text-primary'
                          : 'border-light-subtle bg-light text-dark'
                      }`}
                      onClick={() => handleQuickFill('Manager', 'Manager')}
                    >
                      <div className="d-flex align-items-center gap-1 small fw-bold">
                        <Briefcase size={13} className="text-primary" />
                        <span>Management</span>
                      </div>
                      <span className="text-muted extra-small" style={{ fontSize: '0.7rem' }}>
                        Manager / Manager
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* Forgot Password Mode */
            <div className="card-body p-4 p-sm-5">
              <button
                type="button"
                className="btn btn-sm btn-link text-decoration-none text-muted p-0 d-flex align-items-center gap-1 mb-3"
                onClick={() => setMode('login')}
              >
                <ArrowLeft size={14} />
                <span>Back to Sign In</span>
              </button>

              <div className="d-flex align-items-center gap-2 mb-2">
                <div className="p-2 rounded bg-primary-subtle text-primary">
                  <Mail size={18} />
                </div>
                <h4 className="fw-bold text-dark mb-0">Reset Password</h4>
              </div>
              <p className="text-muted small mb-4">
                We will dispatch password recovery details to your registered Gmail address configured in system settings.
              </p>

              {forgotSuccess && (
                <div className="alert alert-success d-flex align-items-start gap-2 py-3 small shadow-sm mb-4">
                  <CheckCircle2 size={18} className="text-success flex-shrink-0 mt-0.5" />
                  <div>
                    <div className="fw-bold mb-1">Email Dispatched!</div>
                    <div>{forgotSuccess}</div>
                  </div>
                </div>
              )}

              {forgotError && (
                <div className="alert alert-danger d-flex align-items-center gap-2 py-2 small shadow-sm mb-4">
                  <AlertCircle size={16} className="text-danger flex-shrink-0" />
                  <div>{forgotError}</div>
                </div>
              )}

              <form onSubmit={handleForgotPassword}>
                <div className="mb-4">
                  <label className="form-label small fw-semibold text-secondary">
                    Registered Username or Email
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-light text-muted">
                      <User size={16} />
                    </span>
                    <input
                      type="text"
                      className="form-control"
                      value={forgotInput}
                      onChange={(e) => setForgotInput(e.target.value)}
                      placeholder="e.g. admin, Manager, or email"
                      required
                    />
                  </div>
                  <small className="text-muted mt-1 d-block" style={{ fontSize: '0.75rem' }}>
                    System uses configured Gmail SMTP to forward recovery tokens.
                  </small>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary w-100 py-2 fw-semibold d-flex align-items-center justify-content-center gap-2 shadow-sm"
                  disabled={forgotLoading || !forgotInput.trim()}
                >
                  {forgotLoading ? (
                    <span className="spinner-border spinner-border-sm" role="status" />
                  ) : (
                    <>
                      <span>Send Password Reset Mail</span>
                      <Mail size={16} />
                    </>
                  )}
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Footer info */}
        <div className="text-center mt-3 text-white-50 extra-small" style={{ fontSize: '0.72rem' }}>
          Mountain Enterprises • GSTIN: 33JXIPS9555Q1Z5 • Thirumullaivoyal, Chennai
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
