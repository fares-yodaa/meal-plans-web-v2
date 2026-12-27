import { Link } from 'react-router-dom';

export default function Brand({ to, note }) {
  return (
    <Link to={to} className="brand">
      <span className="brand-mark" aria-hidden="true">E</span>
      <span>
        <span className="brand-name">EatEase <span className="brand-version">Version 2</span></span>
        {note && <span className="brand-note">{note}</span>}
      </span>
    </Link>
  );
}
