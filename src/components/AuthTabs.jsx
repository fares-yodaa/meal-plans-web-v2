import { Link } from 'react-router-dom';

export default function AuthTabs({ current }) {
  return (
    <div className="tabs">
      <Link to="/login" className={current === 'login' ? 'tab active' : 'tab'} aria-current={current === 'login' ? 'page' : undefined}>Sign in</Link>
      <Link to="/register" className={current === 'register' ? 'tab active' : 'tab'} aria-current={current === 'register' ? 'page' : undefined}>Create account</Link>
    </div>
  );
}
