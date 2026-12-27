import { useState } from 'react';
import { api } from '../api.js';
import { useLoad } from '../useLoad.js';
import { amount, groupBy, unitName } from '../format.js';
import { ErrorMessage, Loading } from '../components/Status.jsx';

export default function KitchenPage() {
  const kitchen = useLoad('/api/kitchen');
  const catalogue = useLoad('/api/ingredients');
  const [ingredientId, setIngredientId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const ingredients = catalogue.data?.ingredients || [];
  const selected = ingredients.find((item) => String(item.id) === ingredientId);

  async function send(path, options) {
    setBusy(true);
    setError('');
    try {
      kitchen.setData(await api('/api/kitchen/' + path, options));
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function handleSave(event) {
    event.preventDefault();
    if (!ingredientId) {
      setError('Please choose an ingredient.');
      return;
    }
    if (!(Number(quantity) > 0)) {
      setError('Amount must be a number above 0.');
      return;
    }
    if (await send(ingredientId, { method: 'PUT', body: JSON.stringify({ quantity: Number(quantity) }) })) {
      setIngredientId('');
      setQuantity('');
    }
  }

  function handleEdit(item) {
    setIngredientId(String(item.ingredient_id));
    setQuantity(String(item.quantity));
    document.getElementById('kitchen-amount').focus();
  }

  const items = kitchen.data?.items;

  return (
    <section>
      <div className="page-header">
        <div>
          <h1>My Kitchen</h1>
          <p className="page-description">Keep a list of the food you already have, so new plans only buy what is missing.</p>
        </div>
      </div>

      <div className="two-column">
        <div>
          <ErrorMessage>{kitchen.error || catalogue.error}</ErrorMessage>
          {!items && !kitchen.error && <Loading>Loading your kitchen...</Loading>}
          {items?.length === 0 && (
            <div className="card empty-state">
              <h2>Your kitchen is empty</h2>
              <p className="muted">Add rice, oil or anything else you already have at home.</p>
            </div>
          )}
          {items?.length > 0 && (
            <div className="card kitchen-list">
              {groupBy(items, 'category').map(([category, group]) => (
                <div key={category}>
                  <h2>{category}</h2>
                  <ul className="simple-list">
                    {group.map((item) => (
                      <li key={item.ingredient_id}>
                        <span><strong>{item.name}</strong><br /><span className="muted">{amount(item.quantity, item.unit)}</span></span>
                        <span className="actions table-actions">
                          <button type="button" className="btn btn-secondary" disabled={busy} onClick={() => handleEdit(item)} aria-label={'Change ' + item.name}>Change</button>
                          <button type="button" className="btn btn-danger-soft" disabled={busy} onClick={() => send(item.ingredient_id, { method: 'DELETE' })} aria-label={'Remove ' + item.name}>Remove</button>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>

        <form className="card add-meal-card kitchen-form" onSubmit={handleSave} noValidate>
          <h2>Add or Change Food</h2>
          <div className="field">
            <label htmlFor="kitchen-ingredient">Ingredient</label>
            <select id="kitchen-ingredient" value={ingredientId} onChange={(event) => setIngredientId(event.target.value)}>
              <option value="">Choose an ingredient</option>
              {groupBy(ingredients, 'category').map(([category, group]) => (
                <optgroup key={category} label={category}>
                  {group.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                </optgroup>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="kitchen-amount">Amount{selected ? ' (' + unitName(selected.unit) + ')' : ''}</label>
            <input id="kitchen-amount" inputMode="decimal" placeholder="e.g. 500" value={quantity} onChange={(event) => setQuantity(event.target.value)} />
          </div>
          <ErrorMessage>{error}</ErrorMessage>
          <button type="submit" className="btn btn-primary full-width" disabled={busy}>Save to My Kitchen</button>
        </form>
      </div>
    </section>
  );
}
