import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

export default function RegisterPage() {
  const { user, loading, register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Name is required.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSaving(true);
    try {
      await register(name.trim(), email.trim(), password);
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
        <h1>Create your account</h1>
        <p className="auth-description">Plan your meals and stay within your budget.</p>
      </div>
      <form onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="name">Name</label>
          <input id="name" placeholder="Your name" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} maxLength={100} required />
        </div>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" type="email" placeholder="you@example.com" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input id="password" type="password" autoComplete="new-password" aria-describedby="password-hint" value={password} onChange={(event) => setPassword(event.target.value)} minLength={6} required />
          <p id="password-hint" className="field-hint">Use at least 6 characters.</p>
        </div>
        {error && <p className="error error-banner" role="alert">{error}</p>}
        <button type="submit" className="btn btn-primary full-width" disabled={saving}>
          {saving ? 'Creating account...' : 'Create Account'}
        </button>
      </form>
      <p className="auth-footer">Already have an account? <Link to="/login">Sign in</Link></p>
    </section>
  );
}
