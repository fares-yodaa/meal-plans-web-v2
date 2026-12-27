import { Link, Navigate, useParams } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import { AccountDetails, PasswordForm } from '../components/AccountForms.jsx';
import PreferenceForms from '../components/PreferenceForms.jsx';

const accountSections = [['account', 'Account details'], ['password', 'Password and security']];
const shopperSections = [['household', 'Household and diet'], ['budget', 'Supermarket and budget'], ...accountSections];

export default function ProfilePage() {
  const { user } = useAuth();
  const isShopper = user.role === 'shopper';
  const sections = isShopper ? shopperSections : accountSections;
  const { section = sections[0][0] } = useParams();

  if (!sections.some(([key]) => key === section)) {
    return <Navigate to="/profile" replace />;
  }

  return (
    <section>
      <div className="page-header">
        <div>
          <h1>{isShopper ? 'Profile and preferences' : 'Account'}</h1>
          <p className="page-description">Signed in as {user.email}</p>
        </div>
      </div>
      <div className="profile-layout">
        <nav className="side-menu" aria-label="Profile sections">
          {sections.map(([key, label]) => (
            <Link key={key} to={'/profile/' + key} className={key === section ? 'active' : undefined} aria-current={key === section ? 'page' : undefined}>{label}</Link>
          ))}
        </nav>
        <div className="card profile-card">
          {section === 'account' ? <AccountDetails /> : section === 'password' ? <PasswordForm /> : <PreferenceForms key={section} section={section} />}
        </div>
      </div>
    </section>
  );
}
