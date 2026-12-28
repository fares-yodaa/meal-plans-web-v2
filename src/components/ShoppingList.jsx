import { useState } from 'react';
import { api } from '../api.js';
import { groupBy, money } from '../format.js';
import ProductPhoto from './ProductPhoto.jsx';
import { ErrorMessage } from './Status.jsx';

const sumOf = (items) => items.reduce((sum, item) => sum + Number(item.line_cost), 0);

export default function ShoppingList({ items, byStore, path, onChange }) {
  const [saving, setSaving] = useState(null);
  const [error, setError] = useState('');
  const bought = items.filter((item) => item.checked).length;

  async function handleTick(item) {
    const checked = !item.checked;
    setSaving(item.id);
    setError('');
    try {
      await api(path + '/items/' + item.id, { method: 'PATCH', body: JSON.stringify({ checked }) });
      onChange(items.map((other) => (other.id === item.id ? { ...other, checked } : other)));
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(null);
    }
  }

  return (
    <div className="card shopping-list">
      <div className="day-card-header">
        <h2>Shopping list</h2>
        <span className="badge">{bought} of {items.length} bought</span>
      </div>
      <ErrorMessage>{error}</ErrorMessage>
      {groupBy(items, byStore ? 'supermarket_name' : 'category').map(([group, products]) => (
        <div key={group}>
          <h3>{group || 'Other'}{byStore && <span className="muted"> {money(sumOf(products))}</span>}</h3>
          {products.map((item) => (
            <label className={item.checked ? 'shopping-item bought' : 'shopping-item'} key={item.id}>
              <input type="checkbox" checked={item.checked} disabled={saving !== null} onChange={() => handleTick(item)} />
              <ProductPhoto id={item.product_id} version={item.photo_version} />
              <span>{item.packs} × {item.product_name}</span>
              <strong>{money(item.line_cost)}</strong>
            </label>
          ))}
        </div>
      ))}
      <p className="shopping-total"><span>Total</span><strong>{money(sumOf(items))}</strong></p>
    </div>
  );
}
