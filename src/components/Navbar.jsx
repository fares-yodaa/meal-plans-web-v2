import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import Brand from './Brand.jsx';

const links = {
  shopper: [['/dashboard', 'Dashboard'], ['/plans/new', 'New plan'], ['/plans', 'My plans'], ['/recipes', 'Recipes'], ['/kitchen', 'My kitchen'], ['/spending', 'Spending']],
  supermarket: [['/dashboard', 'Dashboard'], ['/products', 'Inventory'], ['/products/new', 'Add product'], ['/recipes', 'Recipes'], ['/store-profile', 'Store profile']],
  admin: [['/dashboard', 'Dashboard'], ['/supermarkets', 'Supermarkets'], ['/users', 'Users'], ['/recipes', 'Recipes'], ['/settings', 'Settings']]
};

const ownLinks = ['/plans/new', '/products/new'];
const portals = { supermarket: 'Supermarket portal', admin: 'Admin' };

function isCurrent(path, pathname) {
  return pathname === path || (pathname.startsWith(path + '/') && !ownLinks.includes(pathname));
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
    setAccountOpen(false);
  }, [pathname]);

  if (!user) {
    return (
      <header className="header">
        <nav className="container nav" aria-label="Main navigation">
          <Brand to="/" />
          <div className="nav-visitor">
            <Link to="/login" className="btn btn-secondary">Sign in</Link>
            <Link to="/register" className="btn btn-primary nav-start">Get started</Link>
          </div>
        </nav>
      </header>
    );
  }

  function closeOnLeave(event) {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setAccountOpen(false);
    }
  }

  return (
    <header className="header">
      <nav className="container nav" aria-label="Main navigation">
        <Brand to="/dashboard" note={portals[user.role]} />
        <button
          type="button"
          className="menu-toggle"
          aria-expanded={menuOpen}
          aria-controls="main-menu"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <span /><span /><span />
        </button>
        <div id="main-menu" className={menuOpen ? 'nav-menu open' : 'nav-menu'}>
          <div className="nav-links">
            {links[user.role].map(([path, label]) => {
              const current = isCurrent(path, pathname);
              return <Link key={path} to={path} className={current ? 'active' : undefined} aria-current={current ? 'page' : undefined}>{label}</Link>;
            })}
          </div>
          <div className="account" onBlur={closeOnLeave} onKeyDown={(event) => event.key === 'Escape' && setAccountOpen(false)}>
            <button type="button" className="account-toggle" aria-expanded={accountOpen} onClick={() => setAccountOpen(!accountOpen)}>
              <span className="account-mark" aria-hidden="true">{user.name.trim().charAt(0).toUpperCase()}</span>
              <span className="user-name">{user.name}</span>
            </button>
            <div className={accountOpen ? 'account-menu open' : 'account-menu'}>
              <Link to="/profile">{user.role === 'shopper' ? 'Profile and preferences' : 'Account details'}</Link>
              <button type="button" onClick={logout}>Sign out</button>
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}
