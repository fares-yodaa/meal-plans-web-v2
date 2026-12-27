import { useState } from 'react';
import { api } from '../api.js';
import { useLoad } from '../useLoad.js';
import { capitalise } from '../format.js';
import FilterChips from '../components/FilterChips.jsx';
import { useConfirm } from '../components/Dialog.jsx';
import SupermarketDialog from '../components/SupermarketDialog.jsx';
import { ErrorMessage, Loading } from '../components/Status.jsx';

const badges = { pending: 'badge badge-dark', active: 'badge', suspended: 'badge badge-warning', rejected: 'badge badge-danger' };

export default function SupermarketsPage() {
  const { data, error, reload } = useLoad('/api/supermarkets');
  const [confirm, confirmDialog] = useConfirm();
  const [actionError, setActionError] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [busy, setBusy] = useState(false);
  const [adding, setAdding] = useState(false);

  async function setStatus(store, status) {
    if (status === 'suspended' && !(await confirm({ title: 'Suspend this supermarket?', text: 'Shoppers will not be able to plan with ' + store.name + ' until you reactivate it.', action: 'Suspend' }))) {
      return;
    }
    if (status === 'rejected' && !(await confirm({ title: 'Reject this supermarket?', text: store.name + ' will stay hidden from shoppers. You can still approve it later.', action: 'Reject' }))) {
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
  const shown = stores.filter((store) => (filter === 'all' || store.status === filter) && [store.name, store.branch, store.city, store.owner_email].join(' ').toLowerCase().includes(text));
  const chips = ['all', 'pending', 'active', 'suspended', 'rejected'].map((key) => [
    key, capitalise(key) + ' (' + stores.filter((store) => key === 'all' || store.status === key).length + ')'
  ]);

  return (
    <section>
      {confirmDialog}
      {adding && <SupermarketDialog onClose={() => setAdding(false)} onAdded={() => { setAdding(false); reload(); }} />}
      <div className="page-header">
        <div>
          <h1>Supermarkets</h1>
          <p className="page-description">Approve new supermarkets before shoppers can plan with them.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setAdding(true)}>+ Add supermarket</button>
      </div>
      <ErrorMessage>{actionError || error}</ErrorMessage>
      {!data && !error && <Loading>Loading supermarkets...</Loading>}
      {data && (
        <div className="table-tools">
          <input type="search" aria-label="Search supermarkets" placeholder="Search by name, city or email" value={search} onChange={(event) => setSearch(event.target.value)} />
          <FilterChips label="Status" options={chips} value={filter} onChange={setFilter} />
        </div>
      )}
      {data && shown.length === 0 && <div className="empty-state empty-dashed"><h2>No supermarkets found</h2><p className="muted">Try another search or status.</p></div>}
      {shown.length > 0 && (
        <div className="card table-wrapper data-table">
          <table>
            <thead>
              <tr><th>Supermarket</th><th>City</th><th>Owner email</th><th>Products in stock</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr>
            </thead>
            <tbody>
              {shown.map((store) => (
                <tr key={store.id}>
                  <td data-label="Supermarket"><span><strong>{store.name}</strong><br /><span className="muted">{store.branch}</span></span></td>
                  <td data-label="City">{store.city}</td>
                  <td data-label="Owner email"><span className="users-email">{store.owner_email || 'No owner'}</span></td>
                  <td data-label="Products in stock">{store.in_stock_count} of {store.product_count}</td>
                  <td data-label="Status"><span className={badges[store.status] + ' role-badge'}>{store.status}</span></td>
                  <td data-label="Actions">
                    <div className="actions table-actions">
                      {store.status === 'active' ? (
                        <button type="button" className="btn btn-secondary" disabled={busy} onClick={() => setStatus(store, 'suspended')}>Suspend</button>
                      ) : (
                        <button type="button" className="btn btn-primary" disabled={busy} onClick={() => setStatus(store, 'active')}>
                          {store.status === 'suspended' ? 'Reactivate' : 'Approve'}
                        </button>
                      )}
                      {store.status === 'pending' && <button type="button" className="btn btn-secondary" disabled={busy} onClick={() => setStatus(store, 'rejected')}>Reject</button>}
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
