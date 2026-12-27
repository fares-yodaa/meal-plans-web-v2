import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

const links = {
  shopper: [['/dashboard', 'Dashboard'], ['/recipes', 'Recipes'], ['/plans', 'My Plans'], ['/kitchen', 'My Kitchen'], ['/spending', 'Spending']],
  supermarket: [['/dashboard', 'Dashboard'], ['/products', 'Products'], ['/recipes', 'Recipes']],
  admin: [['/dashboard', 'Dashboard'], ['/recipes', 'Recipes'], ['/supermarkets', 'Supermarkets'], ['/users', 'Users']]
};

export default function Navbar() {
  const { user, logout, updateName } = useAuth();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  if (!user) {
    return (
      <header className="header">
        <nav className="container nav" aria-label="Main navigation">
          <Link to="/" className="brand">
            <span className="brand-mark" aria-hidden="true">E</span>
            EatEase
          </Link>
          <div className="nav-user">
            <Link to="/login" className="btn btn-secondary">Sign in</Link>
            <Link to="/register" className="btn btn-primary">Get started</Link>
          </div>
        </nav>
      </header>
    );
  }

  function toggleEdit() {
    setName(user.name);
    setError('');
    setEditing(!editing);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!name.trim()) {
      setError('Name is required.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      await updateName(name.trim());
      setEditing(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <header className="header">
        <nav className="container nav" aria-label="Main navigation">
          <Link to="/dashboard" className="brand">
            <span className="brand-mark" aria-hidden="true">E</span>
            EatEase
          </Link>
          <div className="nav-links">
            {links[user.role].map(([path, label]) => <NavLink key={path} to={path}>{label}</NavLink>)}
          </div>
          <div className="nav-user">
            <span className="user-name">{user.name}</span>
            <button type="button" className="btn btn-secondary" onClick={toggleEdit}>Edit Name</button>
            <button type="button" className="btn btn-secondary" onClick={logout}>Sign Out</button>
          </div>
        </nav>
      </header>
      {editing && (
        <div className="container edit-name-container">
          <form className="card edit-name" onSubmit={handleSubmit}>
            <label htmlFor="edit-name">Edit Name</label>
            <div className="edit-name-fields">
              <input
                id="edit-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                maxLength={100}
                required
              />
              <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
              <button type="button" className="btn btn-secondary" onClick={() => setEditing(false)}>Cancel</button>
            </div>
            {error && <p className="error" role="alert">{error}</p>}
          </form>
        </div>
      )}
    </>
  );
}
