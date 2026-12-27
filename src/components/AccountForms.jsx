import { useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import Dialog from './Dialog.jsx';
import Field from './Field.jsx';
import SaveForm from './SaveForm.jsx';

export function AccountDetails() {
  const { user, logout, updateAccount } = useAuth();
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [phone, setPhone] = useState(user.phone || '');
  const [city, setCity] = useState(user.city || '');
  const [password, setPassword] = useState('');
  const [deleting, setDeleting] = useState(false);
  const newEmail = email.trim().toLowerCase() !== user.email;

  async function handleSave() {
    await updateAccount({ name, email, phone, city, ...(newEmail && { current_password: password }) });
    setPassword('');
  }

  return (
    <>
      <h2>Account details</h2>
      <SaveForm onSave={handleSave}>
        <Field id="full-name" label="Full name" maxLength={100} autoComplete="name" value={name} onChange={setName} />
        <Field id="email" label="Email" type="email" autoComplete="email" value={email} onChange={setEmail} />
        {newEmail && <Field id="email-password" label="Current password" type="password" autoComplete="current-password" hint="Needed to change your email, because you sign in with it." value={password} onChange={setPassword} />}
        <Field id="phone" label="Phone (optional)" type="tel" maxLength={30} autoComplete="tel" value={phone} onChange={setPhone} />
        <Field id="city" label="City (optional)" maxLength={60} hint={user.role === 'shopper' ? 'Used to find supermarkets near you.' : undefined} value={city} onChange={setCity} />
      </SaveForm>
      {user.role === 'shopper' && (
        <div className="profile-danger">
          <h3>Delete account</h3>
          <p className="muted">This removes your account, plans, kitchen and saved recipes. It cannot be undone.</p>
          <button type="button" className="btn btn-danger-soft" onClick={() => setDeleting(true)}>Delete account</button>
        </div>
      )}
      {deleting && <DeleteAccount onClose={() => setDeleting(false)} onDeleted={logout} />}
    </>
  );
}

function DeleteAccount({ onClose, onDeleted }) {
  const [password, setPassword] = useState('');

  async function handleDelete() {
    await api('/api/auth/me', { method: 'DELETE', body: JSON.stringify({ current_password: password }) });
    onDeleted();
  }

  return (
    <Dialog title="Delete your account?" onClose={onClose}>
      <p>Your plans, kitchen and saved recipes will be removed. This cannot be undone.</p>
      <SaveForm onSave={handleDelete} label="Delete my account" onCancel={onClose}>
        <Field id="delete-password" label="Current password" type="password" autoComplete="current-password" value={password} onChange={setPassword} />
      </SaveForm>
    </Dialog>
  );
}

export function PasswordForm() {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [again, setAgain] = useState('');

  async function handleSave() {
    if (next !== again) {
      throw new Error('The two new passwords are not the same.');
    }
    await api('/api/auth/password', { method: 'PUT', body: JSON.stringify({ current_password: current, new_password: next }) });
    setCurrent('');
    setNext('');
    setAgain('');
  }

  return (
    <>
      <h2>Password and security</h2>
      <SaveForm onSave={handleSave} label="Change password" savedText="Your password is changed.">
        <Field id="current-password" label="Current password" type="password" autoComplete="current-password" value={current} onChange={setCurrent} />
        <Field id="new-password" label="New password" type="password" autoComplete="new-password" hint="At least 6 characters." value={next} onChange={setNext} />
        <Field id="new-password-again" label="New password again" type="password" autoComplete="new-password" value={again} onChange={setAgain} />
      </SaveForm>
    </>
  );
}
