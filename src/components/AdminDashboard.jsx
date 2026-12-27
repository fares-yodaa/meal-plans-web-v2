import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useLoad } from '../useLoad.js';
import { count } from '../format.js';
import { ErrorMessage, Loading } from './Status.jsx';

export default function AdminDashboard() {
  const users = useLoad('/api/users');
  const recipes = useLoad('/api/recipes');
  const stores = useLoad('/api/supermarkets');
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');

  async function handleApprove(store) {
    setBusy(true);
    setActionError('');
    try {
      await api('/api/supermarkets/' + store.id, { method: 'PATCH', body: JSON.stringify({ status: 'active' }) });
      stores.reload();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const loadError = users.error || recipes.error || stores.error;
  if (loadError) {
    return <ErrorMessage>{loadError}</ErrorMessage>;
  }
  if (!users.data || !recipes.data || !stores.data) {
    return <Loading>Loading dashboard...</Loading>;
  }

  const pending = stores.data.supermarkets.filter((store) => store.status === 'pending');
  const stats = [
    ['Users', users.data.users.length, '/users', 'Manage users'],
    ['Supermarkets', stores.data.supermarkets.length, '/supermarkets', 'Manage supermarkets'],
    ['Pending approvals', pending.length, '/supermarkets', 'Review supermarkets'],
    ['Recipes', recipes.data.recipes.length, '/recipes', 'Manage recipes']
  ];

  return (
    <>
      <div className="stat-cards">
        {stats.map(([label, value, path, link]) => (
          <div className="card stat-card" key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
            <Link to={path} className="back-link">{link}</Link>
          </div>
        ))}
      </div>

      <section className="dashboard-other">
        <div className="dashboard-row">
          <h2>Pending approvals</h2>
          <Link to="/recipes/new" className="btn btn-secondary">+ Add recipe</Link>
        </div>
        <ErrorMessage>{actionError}</ErrorMessage>
        {pending.length === 0 ? (
          <p className="card muted">All supermarkets are reviewed.</p>
        ) : (
          <div className="card table-wrapper data-table">
            <table>
              <thead>
                <tr><th>Name</th><th>City</th><th>Products</th><th><span className="sr-only">Actions</span></th></tr>
              </thead>
              <tbody>
                {pending.map((store) => (
                  <tr key={store.id}>
                    <td data-label="Name"><strong>{store.name}, {store.branch}</strong></td>
                    <td data-label="City">{store.city}</td>
                    <td data-label="Products">{count(store.product_count, 'product')}</td>
                    <td data-label="Actions">
                      <div className="actions table-actions">
                        <button type="button" className="btn btn-primary" disabled={busy} onClick={() => handleApprove(store)} aria-label={'Approve ' + store.name}>Approve</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
