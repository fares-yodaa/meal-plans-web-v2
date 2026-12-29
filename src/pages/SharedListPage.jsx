import { useParams } from 'react-router-dom';
import { useLoad } from '../useLoad.js';
import { count, groupBy, money } from '../format.js';
import { ErrorMessage, Loading } from '../components/Status.jsx';

// A shopping list that someone shared by link. It works without an account and cannot be changed here.
export default function SharedListPage() {
  const { token } = useParams();
  const { data, error } = useLoad('/api/shared/' + encodeURIComponent(token));

  if (!data) {
    return error ? <ErrorMessage>{error}</ErrorMessage> : <Loading>Loading the shopping list...</Loading>;
  }

  const stores = new Set(data.items.map((item) => item.supermarket_name));
  return (
    <section className="shared-page">
      <div className="page-header">
        <div>
          <h1>{data.name}</h1>
          <p className="page-description">Shared shopping list, {count(data.items.length, 'product')}</p>
        </div>
      </div>
      <div className="card shopping-list">
        {groupBy(data.items, stores.size > 1 ? 'supermarket_name' : 'category').map(([group, items]) => (
          <div key={group}>
            <h3>{group || 'Other'}</h3>
            {items.map((item) => (
              <p className={item.checked ? 'shopping-item bought' : 'shopping-item'} key={item.id}>
                <span>{item.packs} × {item.product_name}{item.checked && ' (bought)'}</span>
                <strong>{money(item.line_cost)}</strong>
              </p>
            ))}
          </div>
        ))}
        <p className="shopping-total"><span>Total</span><strong>{money(data.total)}</strong></p>
      </div>
    </section>
  );
}
