import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { money } from '../format.js';
import { ErrorMessage } from './Status.jsx';

export default function StoreCompare({ path, busy, onMove, version }) {
  const [stores, setStores] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => setStores(null), [version]);

  async function handleCompare() {
    setLoading(true);
    setError('');
    try {
      const data = await api(path + '/compare');
      setStores(data.supermarkets);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card compare-card">
      <h2>Compare supermarkets</h2>
      <p className="muted">See what the same meals cost in each supermarket.</p>
      <ErrorMessage>{error}</ErrorMessage>
      {!stores ? (
        <button type="button" className="btn btn-secondary full-width" onClick={handleCompare} disabled={busy || loading}>
          {loading ? 'Comparing...' : 'Compare prices'}
        </button>
      ) : (
        <ul className="simple-list">
          {stores.map((store) => (
            <li key={store.id ?? 'several'}>
              <span>
                <strong>{store.name}</strong>
                <br />
                <span className="muted">{store.reason || money(store.total) + (store.within_budget ? '' : ', over your budget')}</span>
              </span>
              {store.is_current ? (
                <span className="badge">Your plan</span>
              ) : !store.reason && (
                <button type="button" className="btn btn-secondary" disabled={busy} onClick={() => onMove(store)} aria-label={'Move plan to ' + store.name}>Move here</button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
