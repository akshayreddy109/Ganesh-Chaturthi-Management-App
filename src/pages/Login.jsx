import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const navigate = useNavigate();
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = (e) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => navigate('/dashboard'), 1200);
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '32px 24px',
      position: 'relative',
      overflow: 'hidden',
    }}>

      {/* Decorative background rings */}
      <div style={{
        position: 'absolute', top: '50%', left: '50%',
        transform: 'translate(-50%, -50%)',
        width: '600px', height: '600px',
        border: '1px solid rgba(212,175,55,0.05)',
        borderRadius: '50%', pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute', top: '50%', left: '50%',
        transform: 'translate(-50%, -50%)',
        width: '420px', height: '420px',
        border: '1px solid rgba(212,175,55,0.08)',
        borderRadius: '50%', pointerEvents: 'none',
      }} />

      {/* Top radial glow */}
      <div style={{
        position: 'absolute', top: 0, left: '50%',
        transform: 'translateX(-50%)',
        width: '300px', height: '220px',
        background: 'radial-gradient(ellipse at top, rgba(212,175,55,0.18) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      {/* Logo Section */}
      <div className="stagger-1" style={{ marginBottom: '36px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>

        {/* Logo */}
        <div style={{
          position: 'relative',
          width: '120px', height: '120px',
          marginBottom: '24px',
        }}>
          {/* Spinning gold border */}
          <div style={{
            position: 'absolute', inset: '-5px',
            borderRadius: '50%',
            background: 'conic-gradient(#AA8C2C, #D4AF37, #F3E5AB, #D4AF37, #AA8C2C, #D4AF37, #F3E5AB, #D4AF37, #AA8C2C)',
            animation: 'spin-login 8s linear infinite',
          }} />
          <div style={{
            position: 'absolute', inset: '3px',
            borderRadius: '50%',
            background: '#0A0204',
          }} />
          <div style={{
            position: 'absolute', inset: '0',
            borderRadius: '50%',
            overflow: 'hidden',
            boxShadow: '0 0 40px rgba(212,175,55,0.4), 0 12px 40px rgba(0,0,0,0.6)',
          }}>
            <img
              src="/logo.png"
              alt="Sri Vighneswara Logo"
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              onError={(e) => { e.target.onerror = null; e.target.style.display = 'none'; }}
            />
          </div>
          {/* Halo glow */}
          <div style={{
            position: 'absolute',
            top: '-30%', left: '-30%',
            width: '160%', height: '160%',
            background: 'radial-gradient(circle at center, rgba(212,175,55,0.25) 0%, transparent 65%)',
            borderRadius: '50%',
            animation: 'breathe-login 3s ease-in-out infinite alternate',
            pointerEvents: 'none',
          }} />
        </div>

        {/* Title */}
        <h1 style={{
          fontFamily: 'Ramabhadra, sans-serif',
          fontSize: '1.9rem',
          lineHeight: 1.3,
          textAlign: 'center',
          background: 'linear-gradient(135deg, #F3E5AB 0%, #D4AF37 50%, #AA8C2C 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
          marginBottom: '6px',
        }}>
          శ్రీ విఘ్నేశ్వర<br />ఉత్సవ కమిటీ
        </h1>
        <p style={{
          fontSize: '0.7rem',
          letterSpacing: '3px',
          textTransform: 'uppercase',
          color: 'rgba(255,255,255,0.35)',
          marginBottom: '4px',
        }}>Admin Portal</p>
      </div>

      {/* Form Card */}
      <div className="stagger-2" style={{
        width: '100%', maxWidth: '360px',
        background: 'rgba(255,255,255,0.03)',
        backdropFilter: 'blur(24px)',
        border: '1px solid rgba(212,175,55,0.12)',
        borderTop: '1px solid rgba(212,175,55,0.22)',
        borderRadius: '28px',
        padding: '32px 28px',
        boxShadow: '0 20px 60px rgba(0,0,0,0.5), inset 0 1px 0 rgba(212,175,55,0.08)',
      }}>

        <h2 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '24px', color: 'rgba(255,255,255,0.9)' }}>
          Welcome back 🙏
        </h2>

        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>

          {/* Mobile field */}
          <div>
            <label style={{
              display: 'block', fontSize: '0.7rem', fontWeight: 600,
              letterSpacing: '1.5px', textTransform: 'uppercase',
              color: 'rgba(255,255,255,0.45)', marginBottom: '8px',
            }}>Mobile Number</label>
            <div style={{ position: 'relative' }}>
              <span style={{
                position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)',
                color: 'rgba(255,255,255,0.3)', fontSize: '0.9rem', pointerEvents: 'none',
              }}>📱</span>
              <input
                type="tel"
                className="glass-input"
                placeholder="9876543210"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                required
                style={{ paddingLeft: '44px' }}
              />
            </div>
          </div>

          {/* Password field */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <label style={{
                fontSize: '0.7rem', fontWeight: 600,
                letterSpacing: '1.5px', textTransform: 'uppercase',
                color: 'rgba(255,255,255,0.45)',
              }}>Password</label>
              <button type="button" style={{
                background: 'none', border: 'none', cursor: 'pointer',
                fontSize: '0.75rem', color: 'rgba(212,175,55,0.7)',
              }}>Forgot?</button>
            </div>
            <div style={{ position: 'relative' }}>
              <span style={{
                position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)',
                color: 'rgba(255,255,255,0.3)', fontSize: '0.9rem', pointerEvents: 'none',
              }}>🔒</span>
              <input
                type={showPass ? 'text' : 'password'}
                className="glass-input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={{ paddingLeft: '44px', paddingRight: '48px' }}
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                style={{
                  position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: 'rgba(255,255,255,0.3)', fontSize: '0.85rem',
                }}
              >{showPass ? '🙈' : '👁'}</button>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            style={{
              marginTop: '8px',
              width: '100%',
              padding: '16px 24px',
              background: loading
                ? 'rgba(212,175,55,0.4)'
                : 'linear-gradient(135deg, #F3E5AB 0%, #D4AF37 50%, #AA8C2C 100%)',
              border: 'none',
              borderRadius: '9999px',
              color: '#1A0B0E',
              fontWeight: 700,
              fontSize: '1rem',
              cursor: loading ? 'not-allowed' : 'pointer',
              boxShadow: loading ? 'none' : '0 8px 24px rgba(212,175,55,0.3), inset 0 1px 1px rgba(255,255,255,0.6)',
              transition: 'all 0.3s ease',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
            }}
          >
            {loading ? (
              <>
                <span style={{
                  width: '16px', height: '16px',
                  border: '2px solid rgba(26,11,14,0.3)',
                  borderTopColor: '#1A0B0E',
                  borderRadius: '50%',
                  animation: 'spin-login 0.7s linear infinite',
                  display: 'inline-block',
                }} />
                Signing in…
              </>
            ) : (
              '🙏  Login Securely'
            )}
          </button>
        </form>
      </div>

      {/* Footer */}
      <div className="stagger-3" style={{
        marginTop: '28px', textAlign: 'center',
        color: 'rgba(255,255,255,0.2)', fontSize: '0.7rem',
        display: 'flex', flexDirection: 'column', gap: '4px',
      }}>
        <span>Protected by WebAuthn  •  Version 1.0</span>
        <span style={{ color: 'rgba(212,175,55,0.3)' }}>ॐ गं गणपतये नमः</span>
      </div>

      <style>{`
        @keyframes spin-login { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes breathe-login {
          0%   { transform: scale(0.9); opacity: 0.3; }
          100% { transform: scale(1.1); opacity: 0.7; }
        }
      `}</style>
    </div>
  );
};

export default Login;
