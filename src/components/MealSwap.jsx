import { useLoad } from '../useLoad.js';
import { money } from '../format.js';
import { ErrorMessage, Loading } from './Status.jsx';

function priceChange(difference) {
  if (Math.abs(difference) < 0.005) {
    return 'Same price';
  }
  return money(Math.abs(difference)) + (difference > 0 ? ' more' : ' less');
}

export default function MealSwap({ path, busy, onChoose }) {
  const { data, error } = useLoad(path);

  if (!data) {
    return error ? <ErrorMessage>{error}</ErrorMessage> : <Loading>Finding other meals...</Loading>;
  }
  if (data.options.length === 0) {
    return <p className="swap-panel muted">No other meal fits your answers and what is in stock.</p>;
  }

  return (
    <ul className="swap-panel simple-list">
      {data.options.map((option) => (
        <li key={option.recipe_id}>
          <span>
            <strong>{option.title}</strong>
            <br />
            <span className="muted">
              {option.prep_minutes} min, {priceChange(option.difference)}{!option.within_budget && ', goes over your budget'}
            </span>
          </span>
          <button type="button" className="btn btn-primary" disabled={busy} onClick={() => onChoose(option)} aria-label={'Choose ' + option.title}>Choose</button>
        </li>
      ))}
    </ul>
  );
}
