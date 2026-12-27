import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

export default function LoginPage() {
  const { user, loading, login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }

    setSaving(true);
    try {
      await login(email.trim(), password);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p>Loading...</p>;
  }
  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <section className="card auth-card">
      <div className="auth-header">
        <span className="brand-mark auth-mark" aria-hidden="true">E</span>
        <p className="auth-brand">EatEase</p>
        <h1>Sign In</h1>
        <p className="auth-description">Welcome back to your meal plans.</p>
      </div>
      <form onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" type="email" placeholder="you@example.com" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input id="password" type="password" placeholder="Enter your password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
        </div>
        {error && <p className="error error-banner" role="alert">{error}</p>}
        <button type="submit" className="btn btn-primary full-width" disabled={saving}>
          {saving ? 'Signing in...' : 'Sign In'}
        </button>
      </form>
      <p className="auth-footer">Don't have an account? <Link to="/register">Create an account</Link></p>
    </section>
  );
}
