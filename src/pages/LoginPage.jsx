import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import AuthTabs from '../components/AuthTabs.jsx';
import FieldError from '../components/FieldError.jsx';

export default function LoginPage() {
  const { user, loading, login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const problems = {
      ...(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) && { email: 'Enter a valid email, like name@example.com.' }),
      ...(!password && { password: 'Password is required.' })
    };
    setErrors(problems);
    if (Object.keys(problems).length > 0) {
      return;
    }

    setSaving(true);
    try {
      await login(email.trim(), password);
    } catch (err) {
      setErrors({ password: err.message });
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
      <AuthTabs current="login" />
      <div className="auth-header">
        <h1>Welcome back</h1>
        <p className="auth-description">Sign in to see your plans and shopping lists.</p>
      </div>
      <form onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" type="email" placeholder="name@email.com" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} aria-invalid={Boolean(errors.email)} aria-describedby="email-error" />
          <FieldError id="email-error">{errors.email}</FieldError>
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input id="password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} aria-invalid={Boolean(errors.password)} aria-describedby="password-error" />
          <FieldError id="password-error">{errors.password}</FieldError>
        </div>
        <button type="submit" className="btn btn-primary full-width" disabled={saving}>
          {saving ? 'Signing in...' : 'Sign in'}
        </button>
      </form>
    </section>
  );
}
