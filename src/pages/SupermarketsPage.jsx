import { useState } from 'react';
import { api } from '../api.js';
import { useLoad } from '../useLoad.js';
import { capitalise } from '../format.js';
import FilterChips from '../components/FilterChips.jsx';
import { useConfirm } from '../components/Dialog.jsx';
import { ErrorMessage, Loading } from '../components/Status.jsx';

const badges = { pending: 'badge badge-dark', active: 'badge', suspended: 'badge badge-warning' };

export default function SupermarketsPage() {
  const { data, error, reload } = useLoad('/api/supermarkets');
  const [confirm, confirmDialog] = useConfirm();
  const [actionError, setActionError] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [busy, setBusy] = useState(false);

  async function setStatus(store, status) {
    if (status === 'suspended' && !(await confirm({ title: 'Suspend this supermarket?', text: 'Shoppers will not be able to plan with ' + store.name + ' until you reactivate it.', action: 'Suspend' }))) {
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

  const stores = data?.supermarkets || [];
  const text = search.trim().toLowerCase();
  const shown = stores.filter((store) => (filter === 'all' || store.status === filter) && [store.name, store.branch, store.city].join(' ').toLowerCase().includes(text));
  const chips = ['all', 'pending', 'active', 'suspended'].map((key) => [
    key, capitalise(key) + ' (' + stores.filter((store) => key === 'all' || store.status === key).length + ')'
  ]);

  return (
    <section>
      {confirmDialog}
      <div className="page-header">
        <div>
          <h1>Supermarkets</h1>
          <p className="page-description">Approve new supermarkets before shoppers can plan with them.</p>
        </div>
      </div>
      <ErrorMessage>{actionError || error}</ErrorMessage>
      {!data && !error && <Loading>Loading supermarkets...</Loading>}
      {data && (
        <div className="table-tools">
          <input type="search" aria-label="Search supermarkets" placeholder="Search by name or city" value={search} onChange={(event) => setSearch(event.target.value)} />
          <FilterChips label="Status" options={chips} value={filter} onChange={setFilter} />
        </div>
      )}
      {data && shown.length === 0 && <div className="empty-state empty-dashed"><h2>No supermarkets found</h2><p className="muted">Try another search or status.</p></div>}
      {shown.length > 0 && (
        <div className="card table-wrapper data-table">
          <table>
            <thead>
              <tr><th>Supermarket</th><th>City</th><th>Products in stock</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr>
            </thead>
            <tbody>
              {shown.map((store) => (
                <tr key={store.id}>
                  <td data-label="Supermarket"><span><strong>{store.name}</strong><br /><span className="muted">{store.branch}</span></span></td>
                  <td data-label="City">{store.city}</td>
                  <td data-label="Products in stock">{store.in_stock_count} of {store.product_count}</td>
                  <td data-label="Status"><span className={badges[store.status] + ' role-badge'}>{store.status}</span></td>
                  <td data-label="Actions">
                    <div className="actions table-actions">
                      {store.status === 'active' ? (
                        <button type="button" className="btn btn-secondary" disabled={busy} onClick={() => setStatus(store, 'suspended')}>Suspend</button>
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
