import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';

export default function LoginPage() {
  const { user, login, register } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (isLogin) {
        await login(email, password);
      } else {
        await register(name, email, password);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="logo-mark">EM</div>
          <div>
            <div className="name">Prodige EMS</div>
            <div className="sub">Internship Task 2</div>
          </div>
        </div>
        
        <h1>{isLogin ? 'Welcome back' : 'Create an account'}</h1>
        <p className="hint">
          {isLogin ? 'Please enter your details to sign in.' : 'Register to manage employees.'}
        </p>

        {error && <div className="field-error" style={{ marginBottom: '1rem', background: 'var(--danger-light)', padding: '0.5rem', borderRadius: '4px' }}>{error}</div>}

        <form onSubmit={handleSubmit} className="field">
          {!isLogin && (
            <>
              <label>Full Name</label>
              <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="John Doe" style={{ marginBottom: '1rem' }} />
            </>
          )}

          <label>Email</label>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@prodigy.com" style={{ marginBottom: '1rem' }} />
          
          <label>Password</label>
          <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" style={{ marginBottom: '1.5rem' }} />
          
          <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%', justifyContent: 'center', padding: '0.75rem' }}>
            {loading ? 'Processing...' : isLogin ? 'Sign In' : 'Sign Up'}
          </button>
        </form>

        <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.85rem' }}>
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setIsLogin(!isLogin)} style={{ color: 'var(--primary)', fontWeight: 600, padding: 0 }}>
            {isLogin ? 'Sign Up' : 'Sign In'}
          </button>
        </div>

        {isLogin && (
          <div className="auth-demo" style={{ marginTop: '2rem' }}>
            <h4>Demo Accounts</h4>
            <div className="demo-cred">
              <span className="role">Admin</span>
              <span className="creds">admin@prodigy.com / Admin@123</span>
              <span className="role">HR</span>
              <span className="creds">hr@prodigy.com / Hr@12345</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
