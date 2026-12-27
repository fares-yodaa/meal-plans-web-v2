import { unitName } from '../format.js';

export default function IngredientEditor({ catalogue, rows, onChange }) {
  function update(index, change) {
    onChange(rows.map((row, position) => (position === index ? { ...row, ...change } : row)));
  }

  return (
    <fieldset className="choices field">
      <legend>Ingredients</legend>
      <p className="field-hint">Amounts are for all the servings. A recipe needs ingredients before it can be used in generated plans.</p>
      {rows.map((row, index) => {
        const ingredient = catalogue.find((item) => String(item.id) === row.ingredient_id);
        return (
          <div className="ingredient-row" key={index}>
            <select aria-label={'Ingredient ' + (index + 1)} value={row.ingredient_id} onChange={(event) => update(index, { ingredient_id: event.target.value })}>
              <option value="">Choose an ingredient</option>
              {catalogue.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
            <input aria-label={'Amount of ingredient ' + (index + 1)} inputMode="decimal" placeholder="Amount" value={row.quantity} onChange={(event) => update(index, { quantity: event.target.value })} />
            <span className="muted">{ingredient ? unitName(ingredient.unit) : ''}</span>
            <button type="button" className="btn btn-danger-soft" aria-label={'Remove ingredient ' + (index + 1)} onClick={() => onChange(rows.filter((_, position) => position !== index))}>Remove</button>
          </div>
        );
      })}
      <button type="button" className="btn btn-secondary" onClick={() => onChange([...rows, { ingredient_id: '', quantity: '' }])}>Add Ingredient</button>
    </fieldset>
  );
}
