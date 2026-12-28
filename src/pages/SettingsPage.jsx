import { useState } from 'react';
import { api } from '../api.js';
import { useLoad } from '../useLoad.js';
import Field from '../components/Field.jsx';
import SaveForm from '../components/SaveForm.jsx';
import Toggle from '../components/Toggle.jsx';
import { ErrorMessage, Loading } from '../components/Status.jsx';

const numbers = [
  ['ai_plans_per_user', 'AI plans a day for each shopper', 'After this, the EatEase planner makes their plans.'],
  ['ai_plans_per_day', 'AI plans a day for the whole app', 'Keeps the cost of the AI provider under control.'],
  ['low_stock_level', 'Low stock level', 'Products with this many packs or fewer are shown as low stock.']
];

function SettingsForm({ settings }) {
  const [form, setForm] = useState(settings);
  const change = (name, value) => setForm((current) => ({ ...current, [name]: value }));

  function handleSave() {
    const values = Object.fromEntries(numbers.map(([name]) => [name, Number(form[name])]));
    return api('/api/admin/settings', { method: 'PUT', body: JSON.stringify({ ...form, ...values }) });
  }

  return (
    <SaveForm onSave={handleSave}>
      <Toggle label="Allow AI plans" hint="When this is off, the EatEase planner makes every plan." checked={form.ai_enabled} onChange={(event) => change('ai_enabled', event.target.checked)} />
      <Toggle label="Approve new supermarkets first" hint="When this is off, a new supermarket is open to shoppers as soon as it registers." checked={form.approve_supermarkets} onChange={(event) => change('approve_supermarkets', event.target.checked)} />
      {numbers.map(([name, label, hint]) => (
        <Field key={name} id={name} type="number" min={1} label={label} hint={hint} value={form[name]} onChange={(value) => change(name, value)} />
      ))}
    </SaveForm>
  );
}

export default function SettingsPage() {
  const { data, error } = useLoad('/api/admin/settings');

  return (
    <section className="product-page">
      <h1>Settings</h1>
      <p className="page-description">These choices apply to the whole app.</p>
      {data ? <SettingsForm settings={data.settings} /> : error ? <ErrorMessage>{error}</ErrorMessage> : <Loading>Loading settings...</Loading>}
    </section>
  );
}
