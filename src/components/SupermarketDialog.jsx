import { useState } from 'react';
import { api } from '../api.js';
import Dialog from './Dialog.jsx';
import Field from './Field.jsx';
import SaveForm from './SaveForm.jsx';

export default function SupermarketDialog({ onClose, onAdded }) {
  const [form, setForm] = useState({ name: '', branch: '', city: '', owner_email: '' });
  const field = (name) => ({ id: 'new-' + name, value: form[name], onChange: (value) => setForm((current) => ({ ...current, [name]: value })) });

  async function handleSave() {
    await api('/api/supermarkets', { method: 'POST', body: JSON.stringify(form) });
    onAdded();
  }

  return (
    <Dialog title="Add a supermarket" onClose={onClose}>
      <SaveForm onSave={handleSave} label="Add supermarket" onCancel={onClose}>
        <Field label="Name" maxLength={80} {...field('name')} />
        <Field label="Branch" maxLength={80} {...field('branch')} />
        <Field label="City" maxLength={60} {...field('city')} />
        <Field label="Owner email (optional)" type="email" hint="This account must already exist. It becomes the supermarket's account and can add products." {...field('owner_email')} />
      </SaveForm>
    </Dialog>
  );
}
