import { useState } from 'react';
import { api } from '../api.js';
import { useLoad } from '../useLoad.js';
import Field from '../components/Field.jsx';
import SaveForm from '../components/SaveForm.jsx';
import { ErrorMessage, Loading } from '../components/Status.jsx';

const fields = [
  ['name', 'Supermarket name', { maxLength: 80 }],
  ['branch', 'Branch', { maxLength: 80 }],
  ['city', 'City', { maxLength: 60, hint: 'Shoppers in this city can plan with you.' }],
  ['address', 'Address (optional)', { maxLength: 200 }],
  ['phone', 'Phone (optional)', { maxLength: 30, type: 'tel' }],
  ['opening_hours', 'Opening hours (optional)', { maxLength: 100, placeholder: 'e.g. Every day, 9 am to 11 pm' }],
  ['description', 'About your supermarket (optional)', { maxLength: 500, multiline: true, rows: 4 }]
];

function StoreForm({ store }) {
  const [form, setForm] = useState(() => Object.fromEntries(fields.map(([name]) => [name, store[name] || ''])));

  return (
    <SaveForm onSave={() => api('/api/my-store', { method: 'PATCH', body: JSON.stringify(form) })}>
      <div className="product-fields">
        {fields.map(([name, label, props]) => (
          <Field key={name} id={name} label={label} value={form[name]} onChange={(value) => setForm((current) => ({ ...current, [name]: value }))} {...props} />
        ))}
      </div>
    </SaveForm>
  );
}

export default function StoreProfilePage() {
  const { data, error } = useLoad('/api/my-store');

  return (
    <section className="product-page">
      <h1>Store profile</h1>
      <p className="page-description">The address, phone and opening hours are shown on plans that use your supermarket.</p>
      {data ? <StoreForm store={data.store} /> : error ? <ErrorMessage>{error}</ErrorMessage> : <Loading>Loading your store...</Loading>}
    </section>
  );
}
