import { useState } from 'react';
import { api } from '../api.js';
import { useLoad } from '../useLoad.js';
import { ErrorMessage, Loading } from '../components/Status.jsx';

const badges = { pending: 'badge badge-warning', active: 'badge', suspended: 'badge badge-danger' };

export default function SupermarketsPage() {
  const { data, error, reload } = useLoad('/api/supermarkets');
  const [actionError, setActionError] = useState('');
  const [busy, setBusy] = useState(false);

  async function setStatus(store, status) {
    if (status === 'suspended' && !window.confirm('Suspend ' + store.name + '? Shoppers will not be able to use it.')) {
      return;
    }
    setBusy(true);
    setActionError('');
    try {
      await api('/api/supermarkets/' + store.id, { method: 'PATCH', body: JSON.stringify({ status }) });
      reload();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section>
      <div className="page-header">
        <div>
          <h1>Supermarkets</h1>
          <p className="page-description">Approve new supermarkets before shoppers can plan with them.</p>
        </div>
      </div>
      <ErrorMessage>{actionError || error}</ErrorMessage>
      {!data && !error && <Loading>Loading supermarkets...</Loading>}
      {data && (
        <div className="card table-wrapper data-table">
          <table>
            <thead>
              <tr><th>Supermarket</th><th>City</th><th>Products in stock</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr>
            </thead>
            <tbody>
              {data.supermarkets.map((store) => (
                <tr key={store.id}>
                  <td data-label="Supermarket"><span><strong>{store.name}</strong><br /><span className="muted">{store.branch}</span></span></td>
                  <td data-label="City">{store.city}</td>
                  <td data-label="Products in stock">{store.in_stock_count} of {store.product_count}</td>
                  <td data-label="Status"><span className={badges[store.status] + ' role-badge'}>{store.status}</span></td>
                  <td data-label="Actions">
                    <div className="actions table-actions">
                      {store.status === 'active' ? (
                        <button type="button" className="btn btn-danger-soft" disabled={busy} onClick={() => setStatus(store, 'suspended')}>Suspend</button>
                      ) : (
                        <button type="button" className="btn btn-primary" disabled={busy} onClick={() => setStatus(store, 'active')}>
                          {store.status === 'pending' ? 'Approve' : 'Reactivate'}
                        </button>
                      )}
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
