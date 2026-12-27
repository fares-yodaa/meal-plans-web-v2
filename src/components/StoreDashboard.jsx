import { Link } from 'react-router-dom';
import { useLoad } from '../useLoad.js';
import { count, money } from '../format.js';
import { ErrorMessage, Loading } from './Status.jsx';

const statusMessages = {
  pending: 'Your supermarket is waiting for an admin to approve it. You can add products now, and shoppers will see them once it is approved.',
  rejected: 'An admin did not approve your supermarket, so shoppers cannot plan with it. Check that your store profile is correct, then contact an admin.',
  suspended: 'Your supermarket is suspended, so shoppers cannot plan with it at the moment.'
};

export default function StoreDashboard() {
  const { data, error } = useLoad('/api/my-store');

  if (!data) {
    return error ? <ErrorMessage>{error}</ErrorMessage> : <Loading>Loading dashboard...</Loading>;
  }

  const { store, summary, popular } = data;
  return (
    <>
      {statusMessages[store.status] && <p className="alert alert-warning">{statusMessages[store.status]}</p>}
      <div className="page-header">
        <h2>{store.name}, {store.branch}</h2>
        <Link to="/products" className="btn btn-primary">Manage inventory</Link>
      </div>
      <div className="stat-cards">
        <div className="card stat-card"><span>Total products</span><strong>{summary.products}</strong></div>
        <div className="card stat-card"><span>Low stock</span><strong>{summary.low_stock}</strong></div>
        <div className="card stat-card"><span>Out of stock</span><strong>{summary.out_of_stock}</strong></div>
        <div className="card stat-card"><span>Planned by shoppers</span><strong>{money(summary.plan_value)}</strong></div>
      </div>
      <section className="dashboard-other">
        <h2>Most planned products</h2>
        {popular.length === 0 ? (
          <p className="card muted">Products from shoppers' plans will appear here.</p>
        ) : (
          <ol className="card simple-list">
            {popular.map((product) => (
              <li key={product.name}><span>{product.name}</span><strong>{count(product.packs, 'pack')}</strong></li>
            ))}
          </ol>
        )}
      </section>
    </>
  );
}
