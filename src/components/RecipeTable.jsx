import { Link } from 'react-router-dom';
import { capitalise, money } from '../format.js';

export default function RecipeTable({ recipes, onDelete, deleting }) {
  return (
    <>
      <div className="card table-wrapper data-table">
        <table>
          <thead>
            <tr><th>Recipe</th><th>Category</th><th>Time</th><th>Serves</th><th>Allergens</th><th>Per serving</th><th><span className="sr-only">Actions</span></th></tr>
          </thead>
          <tbody>
            {recipes.map((recipe) => (
              <tr key={recipe.id}>
                <td data-label="Recipe"><Link to={'/recipes/' + recipe.id}><strong>{recipe.title}</strong></Link></td>
                <td data-label="Category">{recipe.category || '-'}</td>
                <td data-label="Time">{recipe.prep_minutes} min</td>
                <td data-label="Serves">{recipe.servings}</td>
                <td data-label="Allergens">{recipe.allergens.length > 0 ? capitalise(recipe.allergens.join(', ')) : 'None'}</td>
                <td data-label="Price">{money(recipe.cost_per_serving)}</td>
                <td data-label="Actions">
                  <div className="actions table-actions recipe-actions">
                    <Link className="btn btn-secondary" to={'/recipes/' + recipe.id + '/edit'} aria-label={'Edit ' + recipe.title}>Edit</Link>
                    <button type="button" className="btn btn-danger-soft" disabled={deleting} onClick={() => onDelete(recipe)} aria-label={'Delete ' + recipe.title}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="field-hint">Showing {recipes.length} recipes</p>
    </>
  );
}
