import { useState } from 'react';
import { api } from '../api.js';
import { useLoad } from '../useLoad.js';
import { count, groupBy, money, unitName } from '../format.js';
import { ErrorMessage, Loading } from '../components/Status.jsx';

const LOW_STOCK = 10;
const emptyForm = { ingredient_id: '', name: '', pack_label: '', pack_size: '', price: '', stock: '' };

const filters = {
  all: { label: 'All products', test: () => true },
  low: { label: 'Low stock', test: (product) => product.stock > 0 && product.stock <= LOW_STOCK },
  out: { label: 'Out of stock', test: (product) => product.stock === 0 }
};

function readForm(form) {
  const price = Number(form.price);
  const product = {
    ingredient_id: Number(form.ingredient_id),
    name: form.name.trim(),
    pack_label: form.pack_label.trim(),
    pack_size: Number(form.pack_size),
    price,
    stock: Number(form.stock)
  };

  if (!product.ingredient_id) return { error: 'Please choose an ingredient.' };
  if (product.name.length < 2) return { error: 'Product name must be at least 2 characters.' };
  if (!product.pack_label) return { error: 'Pack label is required, for example 1 kg.' };
  if (!(product.pack_size > 0)) return { error: 'Pack size must be a number above 0.' };
  if (!(price > 0) || !/^\d+(\.\d{1,2})?$/.test(form.price.trim())) {
    return { error: 'Price must be above 0 with at most two decimal places.' };
  }
  if (!form.stock.trim() || !Number.isInteger(product.stock) || product.stock < 0) {
    return { error: 'Stock must be a whole number, 0 or more.' };
  }
  return { product };
}

function StockBadge({ stock }) {
  if (stock === 0) {
    return <span className="badge badge-danger">Out of stock</span>;
  }
  return <span className={stock <= LOW_STOCK ? 'badge badge-warning' : 'badge'}>{stock} in stock</span>;
}

function ProductForm({ product, ingredients, onSaved, onCancel }) {
  const [form, setForm] = useState(() => (product
    ? Object.fromEntries(Object.keys(emptyForm).map((key) => [key, String(product[key])]))
    : emptyForm));
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const ingredient = ingredients.find((item) => String(item.id) === form.ingredient_id);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const result = readForm(form);
    setError(result.error || '');
    if (result.error) {
      return;
    }

    setSaving(true);
    try {
      await api('/api/my-store/products' + (product ? '/' + product.id : ''), {
        method: product ? 'PUT' : 'POST',
        body: JSON.stringify(result.product)
      });
      onSaved();
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <form className="card plan-edit-form" onSubmit={handleSubmit} noValidate>
      <h2>{product ? 'Edit Product' : 'Add Product'}</h2>
      <div className="product-fields">
        <div className="field">
          <label htmlFor="ingredient_id">Ingredient</label>
          <select id="ingredient_id" name="ingredient_id" value={form.ingredient_id} onChange={handleChange}>
            <option value="">Choose an ingredient</option>
            {groupBy(ingredients, 'category').map(([category, items]) => (
              <optgroup key={category} label={category}>
                {items.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </optgroup>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="name">Product name</label>
          <input id="name" name="name" maxLength={120} value={form.name} onChange={handleChange} />
        </div>
        <div className="field">
          <label htmlFor="pack_label">Pack label</label>
          <input id="pack_label" name="pack_label" placeholder="e.g. 1 kg" maxLength={30} value={form.pack_label} onChange={handleChange} />
        </div>
        <div className="field">
          <label htmlFor="pack_size">Pack size{ingredient ? ' (' + unitName(ingredient.unit) + ')' : ''}</label>
          <input id="pack_size" name="pack_size" inputMode="decimal" placeholder="1000" value={form.pack_size} onChange={handleChange} />
        </div>
        <div className="field">
          <label htmlFor="price">Price (JOD)</label>
          <input id="price" name="price" inputMode="decimal" placeholder="1.25" value={form.price} onChange={handleChange} />
        </div>
        <div className="field">
          <label htmlFor="stock">Packs in stock</label>
          <input id="stock" name="stock" inputMode="numeric" value={form.stock} onChange={handleChange} />
        </div>
      </div>
      <ErrorMessage>{error}</ErrorMessage>
      <div className="actions">
        <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save Product'}</button>
        <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={saving}>Cancel</button>
      </div>
    </form>
  );
}

export default function StorePage() {
  const store = useLoad('/api/my-store');
  const catalogue = useLoad('/api/ingredients');
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [error, setError] = useState('');

  async function handleDelete(product) {
    if (!window.confirm('Delete ' + product.name + '?')) {
      return;
    }
    setError('');
    try {
      await api('/api/my-store/products/' + product.id, { method: 'DELETE' });
      store.reload();
    } catch (err) {
      setError(err.message);
    }
  }

  function openForm(product) {
    setEditing(product);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  if (!store.data) {
    return store.error ? <ErrorMessage>{store.error}</ErrorMessage> : <Loading>Loading your products...</Loading>;
  }

  const { products } = store.data;
  const shown = products.filter((product) => filters[filter].test(product) && product.name.toLowerCase().includes(search.trim().toLowerCase()));

  return (
    <section>
      <div className="page-header">
        <div>
          <h1>Products</h1>
          <p className="page-description">Keep prices and stock right, so shoppers get plans they can really buy.</p>
        </div>
        {!editing && <button type="button" className="btn btn-primary" onClick={() => openForm({})}>Add Product</button>}
      </div>

      {editing && (
        <ProductForm
          key={editing.id || 'new'}
          product={editing.id ? editing : null}
          ingredients={catalogue.data?.ingredients || []}
          onSaved={() => { setEditing(null); store.reload(); }}
          onCancel={() => setEditing(null)}
        />
      )}
      <ErrorMessage>{error || catalogue.error}</ErrorMessage>

      <div className="card filter-bar">
        <input type="search" aria-label="Search products" placeholder="Search products..." value={search} onChange={(event) => setSearch(event.target.value)} />
        <select aria-label="Stock level" value={filter} onChange={(event) => setFilter(event.target.value)}>
          {Object.entries(filters).map(([key, { label }]) => <option key={key} value={key}>{label}</option>)}
        </select>
        <span className="muted">{count(shown.length, 'product')}</span>
      </div>

      {shown.length === 0 ? (
        <div className="card empty-state"><h2>No products found</h2><p className="muted">Try another search or stock level.</p></div>
      ) : (
        <div className="card table-wrapper data-table">
          <table>
            <thead>
              <tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th><span className="sr-only">Actions</span></th></tr>
            </thead>
            <tbody>
              {shown.map((product) => (
                <tr key={product.id}>
                  <td data-label="Product"><strong>{product.name}</strong></td>
                  <td data-label="Category">{product.category}</td>
                  <td data-label="Price">{money(product.price)}</td>
                  <td data-label="Stock"><StockBadge stock={product.stock} /></td>
                  <td data-label="Actions">
                    <div className="actions table-actions">
                      <button type="button" className="btn btn-secondary" onClick={() => openForm(product)} aria-label={'Edit ' + product.name}>Edit</button>
                      <button type="button" className="btn btn-danger-soft" onClick={() => handleDelete(product)} aria-label={'Delete ' + product.name}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
