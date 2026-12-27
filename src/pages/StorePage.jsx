import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useLoad } from '../useLoad.js';
import { count, groupBy, money, unitName } from '../format.js';
import { useConfirm } from '../components/Dialog.jsx';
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
  return <span className={stock <= LOW_STOCK ? 'badge badge-warning' : 'badge'}>{stock <= LOW_STOCK ? 'Low stock' : 'In stock'}</span>;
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
    <form onSubmit={handleSubmit} noValidate>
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
        <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save product'}</button>
        <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={saving}>Cancel</button>
      </div>
    </form>
  );
}

export default function StorePage({ adding = false }) {
  const navigate = useNavigate();
  const { id } = useParams();
  const [confirm, confirmDialog] = useConfirm();
  const store = useLoad('/api/my-store');
  const catalogue = useLoad('/api/ingredients');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [category, setCategory] = useState('');
  const [error, setError] = useState('');

  async function handleDelete(product) {
    if (!(await confirm({ title: 'Delete this product?', text: product.name + ' will be removed from your inventory. Plans that already use it keep the old price. This cannot be undone.', action: 'Delete product' }))) {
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

  const closeForm = () => navigate('/products');

  if (!store.data) {
    return store.error ? <ErrorMessage>{store.error}</ErrorMessage> : <Loading>Loading your products...</Loading>;
  }

  const { products, summary } = store.data;

  if (adding || id) {
    const editing = products.find((product) => String(product.id) === id);
    return (
      <section className="product-page">
        <Link className="back-link detail-back" to="/products">← Back to inventory</Link>
        <h1>{editing ? 'Edit product' : 'Add product'}</h1>
        <ErrorMessage>{catalogue.error}</ErrorMessage>
        {id && !editing ? (
          <ErrorMessage>Product not found.</ErrorMessage>
        ) : (
          <ProductForm product={editing} ingredients={catalogue.data?.ingredients || []} onSaved={closeForm} onCancel={closeForm} />
        )}
      </section>
    );
  }

  const categories = [...new Set(products.map((product) => product.category))].sort();
  const shown = products.filter((product) => filters[filter].test(product) && (!category || product.category === category) && product.name.toLowerCase().includes(search.trim().toLowerCase()));

  return (
    <section>
      {confirmDialog}
      <div className="page-header">
        <div>
          <h1>Inventory</h1>
          <p className="page-description">{store.data.store.name}, {store.data.store.branch}</p>
        </div>
        <Link to="/products/new" className="btn btn-primary">+ Add product</Link>
      </div>

      <ErrorMessage>{error}</ErrorMessage>

      <div className="stat-cards">
        <div className="card stat-card"><span>Total products</span><strong>{summary.products}</strong></div>
        <div className="card stat-card"><span>Low stock</span><strong>{summary.low_stock}</strong></div>
        <div className="card stat-card"><span>Out of stock</span><strong>{summary.out_of_stock}</strong></div>
      </div>

      <div className="filter-bar">
        <div className="filter-search">
          <label htmlFor="product-search">Search</label>
          <input id="product-search" type="search" placeholder="Search products..." value={search} onChange={(event) => setSearch(event.target.value)} />
        </div>
        <div>
          <label htmlFor="product-category">Category</label>
          <select id="product-category" value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="">All categories</option>
            {categories.map((item) => <option key={item}>{item}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="product-stock">Stock level</label>
          <select id="product-stock" value={filter} onChange={(event) => setFilter(event.target.value)}>
            {Object.entries(filters).map(([key, { label }]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </div>
      </div>

      {products.length === 0 ? (
        <div className="empty-state empty-dashed">
          <h2>No products yet</h2>
          <p className="muted">Add your first product. Plans can only use supermarkets that have products and prices.</p>
          <Link to="/products/new" className="btn btn-primary">+ Add product</Link>
        </div>
      ) : shown.length === 0 ? (
        <div className="empty-state empty-dashed"><h2>No products found</h2><p className="muted">Try another search, category or stock level.</p></div>
      ) : (
        <div className="card table-wrapper data-table">
          <table>
            <thead>
              <tr><th>Product</th><th>Category</th><th>Unit</th><th>Price</th><th>In stock</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr>
            </thead>
            <tbody>
              {shown.map((product) => (
                <tr key={product.id}>
                  <td data-label="Product"><strong>{product.name}</strong></td>
                  <td data-label="Category">{product.category}</td>
                  <td data-label="Unit">{product.pack_label}</td>
                  <td data-label="Price">{money(product.price)}</td>
                  <td data-label="In stock">{product.stock}</td>
                  <td data-label="Status"><StockBadge stock={product.stock} /></td>
                  <td data-label="Actions">
                    <div className="actions table-actions">
                      <Link className="btn btn-secondary" to={'/products/' + product.id + '/edit'} aria-label={'Edit ' + product.name}>Edit</Link>
                      <button type="button" className="btn btn-danger-soft" onClick={() => handleDelete(product)} aria-label={'Delete ' + product.name}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="field-hint">Showing {shown.length} of {count(products.length, 'product')}</p>
    </section>
  );
}
