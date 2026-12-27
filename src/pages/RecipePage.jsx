import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import { useLoad } from '../useLoad.js';
import { amount, count, money } from '../format.js';
import RecipeImage from '../components/RecipeImage.jsx';
import { ErrorMessage, Loading } from '../components/Status.jsx';

export default function RecipePage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { data, error } = useLoad('/api/recipes/' + id);

  if (!data) {
    return error ? <ErrorMessage>{error}</ErrorMessage> : <Loading>Loading recipe...</Loading>;
  }

  const { recipe } = data;
  const allergens = [...new Set(recipe.ingredients.flatMap((ingredient) => ingredient.allergens))];
  const steps = (recipe.instructions || '').split('\n').filter((line) => line.trim());

  return (
    <section>
      <Link className="back-link detail-back" to="/recipes">← Back to Recipes</Link>
      <div className="card recipe-hero">
        <RecipeImage recipe={recipe} className="recipe-hero-image" alt={recipe.title} />
        <div>
          <div className="actions">
            {recipe.category && <span className="badge">{recipe.category}</span>}
            {recipe.cuisine && <span className="price-pill">{recipe.cuisine}</span>}
          </div>
          <h1>{recipe.title}</h1>
          {recipe.description && <p className="muted">{recipe.description}</p>}
          <dl className="recipe-facts">
            <div><dt>Time</dt><dd>{recipe.prep_minutes} min</dd></div>
            <div><dt>Serves</dt><dd>{recipe.servings}</dd></div>
            <div><dt>Cost</dt><dd>{money(recipe.cost_per_serving)} per serving</dd></div>
          </dl>
          {recipe.ingredients.length > 0 && (
            <p className="muted">{allergens.length > 0 ? 'Contains ' + allergens.join(', ') + '.' : 'No listed allergens.'} Always check the product label.</p>
          )}
          {user.role === 'admin' && <Link className="btn btn-secondary" to={'/recipes/' + recipe.id + '/edit'}>Edit Recipe</Link>}
        </div>
      </div>
      <div className="two-column recipe-body">
        <div className="card">
          <h2>How to make it</h2>
          {steps.length > 0 ? <ol className="recipe-steps">{steps.map((line) => <li key={line}>{line}</li>)}</ol> : <p className="muted">No steps have been added yet.</p>}
        </div>
        <div className="card">
          <h2>Ingredients</h2>
          {recipe.ingredients.length > 0 ? (
            <>
              <p className="muted">For {count(recipe.servings, 'serving')}.</p>
              <ul className="simple-list">
                {recipe.ingredients.map((ingredient) => (
                  <li key={ingredient.ingredient_id}><span>{ingredient.name}</span><strong>{amount(ingredient.quantity, ingredient.unit)}</strong></li>
                ))}
              </ul>
            </>
          ) : <p className="muted">No ingredients have been added yet.</p>}
        </div>
      </div>
    </section>
  );
}
