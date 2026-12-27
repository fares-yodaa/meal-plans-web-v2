import { useState } from 'react';
import { Navigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import AuthTabs from '../components/AuthTabs.jsx';

const roles = [
  ['shopper', 'Shopper', 'Plan meals on a budget'],
  ['supermarket', 'Supermarket', 'Add products and stock']
];

export default function RegisterPage() {
  const { user, loading, register } = useAuth();
  const [params] = useSearchParams();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState(params.get('role') === 'supermarket' ? 'supermarket' : 'shopper');
  const [store, setStore] = useState({ name: '', branch: '', city: '' });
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

    if (role === 'supermarket' && Object.values(store).some((value) => value.trim().length < 2)) {
      setError('Please enter the supermarket name, branch and city.');
      return;
    }

    setSaving(true);
    try {
      await register({ name: name.trim(), email: email.trim(), password, role, ...(role === 'supermarket' && { store }) });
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
    <section className="auth-card">
      <AuthTabs current="register" />
      <div className="auth-header">
        <h1>Create your account</h1>
        <p className="auth-description">Plan your meals and stay within your budget.</p>
      </div>
      <form onSubmit={handleSubmit}>
        <fieldset className="choices field">
          <legend>I am a...</legend>
          <div className="role-cards">
            {roles.map(([value, label, hint]) => (
              <label className="role-card" key={value}>
                <input type="radio" name="role" value={value} checked={role === value} onChange={() => setRole(value)} />
                <strong>{label}</strong>
                <span>{hint}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="field">
          <label htmlFor="name">Full name</label>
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
        {role === 'supermarket' && (
          <>
            {[['name', 'Supermarket name'], ['branch', 'Branch'], ['city', 'City']].map(([key, label]) => (
              <div className="field" key={key}>
                <label htmlFor={'store-' + key}>{label}</label>
                <input
                  id={'store-' + key}
                  value={store[key]}
                  onChange={(event) => setStore((current) => ({ ...current, [key]: event.target.value }))}
                  maxLength={key === 'city' ? 60 : 80}
                  required
                />
              </div>
            ))}
            <p className="field-hint field">An admin approves new supermarkets before shoppers see them.</p>
          </>
        )}
        {error && <p className="error error-banner" role="alert">{error}</p>}
        <button type="submit" className="btn btn-primary full-width" disabled={saving}>
          {saving ? 'Creating account...' : 'Create account'}
        </button>
      </form>
    </section>
  );
}
