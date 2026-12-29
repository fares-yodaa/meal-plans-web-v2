import { Link } from 'react-router-dom';
import { capitalise, count, money } from '../format.js';

const badges = { pending: 'badge badge-dark', approved: 'badge', rejected: 'badge badge-danger' };

export default function RecipeTable({ recipes, canManage, onDelete, onReview, busy }) {
  return (
    <>
      <div className="card table-wrapper data-table">
        <table>
          <thead>
            <tr><th>Recipe</th><th>Category</th><th>Time</th><th className="wide-only">Allergens</th><th>Per serving</th><th className="wide-only">Source</th><th>Status</th>{canManage && <th><span className="sr-only">Actions</span></th>}</tr>
          </thead>
          <tbody>
            {recipes.map((recipe) => (
              <tr key={recipe.id}>
                <td data-label="Recipe"><Link to={'/recipes/' + recipe.id}><strong>{recipe.title}</strong></Link></td>
                <td data-label="Category">{recipe.category || '-'}</td>
                <td data-label="Time">{recipe.prep_minutes} min</td>
                <td className="wide-only" data-label="Allergens">{recipe.allergens.length > 0 ? capitalise(recipe.allergens.join(', ')) : 'None'}</td>
                <td data-label="Price">{money(recipe.cost_per_serving)}</td>
                <td className="wide-only" data-label="Source"><span className="badge">{recipe.source === 'themealdb' ? 'TheMealDB' : 'Manual'}</span></td>
                <td data-label="Status"><span className={badges[recipe.status] + ' role-badge'}>{recipe.status}</span></td>
                {canManage && <td data-label="Actions">
                  <div className="actions table-actions recipe-actions">
                    {recipe.status !== 'approved' && <button type="button" className="btn btn-primary" disabled={busy} onClick={() => onReview(recipe, 'approved')} aria-label={'Approve ' + recipe.title}>Approve</button>}
                    {recipe.status === 'pending' && <button type="button" className="btn btn-secondary" disabled={busy} onClick={() => onReview(recipe, 'rejected')} aria-label={'Reject ' + recipe.title}>Reject</button>}
                    <Link className="btn btn-secondary" to={'/recipes/' + recipe.id + '/edit'} aria-label={'Edit ' + recipe.title}>Edit</Link>
                    <button type="button" className="btn btn-danger-soft" disabled={busy} onClick={() => onDelete(recipe)} aria-label={'Delete ' + recipe.title}>Delete</button>
                  </div>
                </td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="field-hint">Showing {count(recipes.length, 'recipe')}</p>
    </>
  );
}
