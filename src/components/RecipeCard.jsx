import { Link } from 'react-router-dom';
import RecipeImage from './RecipeImage.jsx';

export default function RecipeCard({ recipe, isAdmin, onDelete, deleting }) {
  return (
    <article className="card recipe-card">
      <RecipeImage recipe={recipe} className="recipe-image" alt={recipe.title} />
      <div className="recipe-details">
        <div className="recipe-meta">
          {recipe.category && <span className="badge">{recipe.category}</span>}
          <span className="price-pill">{Number(recipe.cost_per_serving).toFixed(2)} JOD / serving</span>
        </div>
        <h2><Link to={'/recipes/' + recipe.id}>{recipe.title}</Link></h2>
        {recipe.description && <p className="recipe-description">{recipe.description}</p>}
        <p className="recipe-extra">{recipe.prep_minutes} min{recipe.cuisine && ', ' + recipe.cuisine}</p>
        {isAdmin && (
          <div className="actions recipe-actions">
            <Link className="btn btn-secondary" to={'/recipes/' + recipe.id + '/edit'}>Edit</Link>
            <button type="button" className="btn btn-danger-soft" disabled={deleting} onClick={() => onDelete(recipe)}>
              Delete
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
