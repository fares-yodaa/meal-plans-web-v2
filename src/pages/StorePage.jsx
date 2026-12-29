import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useLoad } from '../useLoad.js';
import { count, money, shortDate } from '../format.js';
import { useConfirm } from '../components/Dialog.jsx';
import ImportDialog from '../components/ImportDialog.jsx';
import ProductForm from '../components/ProductForm.jsx';
import ProductPhoto from '../components/ProductPhoto.jsx';
import { ErrorMessage, Loading } from '../components/Status.jsx';

const filters = {
  all: { label: 'All products', test: () => true },
  low: { label: 'Low stock', test: (product, lowStock) => product.stock > 0 && product.stock <= lowStock },
  out: { label: 'Out of stock', test: (product) => product.stock === 0 }
};

function StockBadge({ stock, lowStock }) {
  if (stock === 0) {
    return <span className="badge badge-danger">Out of stock</span>;
  }
  return <span className={stock <= lowStock ? 'badge badge-warning' : 'badge'}>{stock <= lowStock ? 'Low stock' : 'In stock'}</span>;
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
  const [importing, setImporting] = useState(false);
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

  const { products, summary, low_stock_level: lowStock } = store.data;

  if (adding || id) {
    const editing = products.find((product) => String(product.id) === id);
    return (
      <section className="product-page">
        <Link className="back-link detail-back" to="/products">← Back to inventory</Link>
        <h1>{editing ? 'Edit product' : 'Add product'}</h1>
        <ErrorMessage>{catalogue.error}</ErrorMessage>
        {id && !editing ? (
          <ErrorMessage>Product not found.</ErrorMessage>
        ) : catalogue.data && (
          <ProductForm product={editing} ingredients={catalogue.data.ingredients} onSaved={closeForm} onCancel={closeForm} />
        )}
      </section>
    );
  }

  const lastUpdate = products.map((product) => product.updated_at).sort().at(-1);
  const categories = [...new Set(products.map((product) => product.category))].sort();
  const shown = products.filter((product) => filters[filter].test(product, lowStock) && (!category || product.category === category) && product.name.toLowerCase().includes(search.trim().toLowerCase()));

  return (
    <section>
      {confirmDialog}
      {importing && <ImportDialog onClose={() => setImporting(false)} onImported={store.reload} />}
      <div className="page-header">
        <div>
          <h1>Inventory</h1>
          <p className="page-description">{store.data.store.name}, {store.data.store.branch}</p>
        </div>
        <div className="actions">
          <button type="button" className="btn btn-secondary" onClick={() => setImporting(true)}>Import CSV</button>
          <Link to="/products/new" className="btn btn-primary">+ Add product</Link>
        </div>
      </div>

      <ErrorMessage>{error}</ErrorMessage>

      <div className="stat-cards">
        <div className="card stat-card"><span>Total products</span><strong>{summary.products}</strong></div>
        <div className="card stat-card"><span>Low stock</span><strong>{summary.low_stock}</strong></div>
        <div className="card stat-card"><span>Out of stock</span><strong>{summary.out_of_stock}</strong></div>
        <div className="card stat-card"><span>Last price update</span><strong>{lastUpdate ? shortDate(lastUpdate) : '-'}</strong></div>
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
          <div className="actions">
            <Link to="/products/new" className="btn btn-primary">+ Add product</Link>
            <button type="button" className="btn btn-secondary" onClick={() => setImporting(true)}>Import CSV</button>
          </div>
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
                  <td data-label="Product"><span className="product-name"><ProductPhoto id={product.id} version={product.photo_version} /><strong>{product.name}</strong></span></td>
                  <td data-label="Category">{product.category}</td>
                  <td data-label="Unit">{product.pack_label}</td>
                  <td data-label="Price">{money(product.price)}</td>
                  <td data-label="In stock">{product.stock}</td>
                  <td data-label="Status"><StockBadge stock={product.stock} lowStock={lowStock} /></td>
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
