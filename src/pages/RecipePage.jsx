import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import { useLoad } from '../useLoad.js';
import { amount, count, money } from '../format.js';
import { EQUIPMENT, labelOf } from '../options.js';
import MealSwap from '../components/MealSwap.jsx';
import RecipeImage from '../components/RecipeImage.jsx';
import { ErrorMessage, Loading } from '../components/Status.jsx';

export default function RecipePage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const planId = params.get('plan');
  const mealId = planId && params.get('meal');
  const mealPath = '/api/plans/' + planId + '/meals/' + mealId;
  const { data, error, setData } = useLoad('/api/recipes/' + id);
  const [swapping, setSwapping] = useState(false);
  const [swapError, setSwapError] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  async function handleSwap(option) {
    setSwapping(true);
    setSwapError('');
    try {
      await api(mealPath, { method: 'PUT', body: JSON.stringify({ recipe_id: option.recipe_id }) });
      navigate('/plans/' + planId);
    } catch (err) {
      setSwapError(err.message);
      setSwapping(false);
    }
  }

  async function handleSave() {
    setSaving(true);
    setSaveError('');
    try {
      const { is_saved: isSaved } = await api('/api/recipes/' + id + '/save', { method: data.recipe.is_saved ? 'DELETE' : 'PUT' });
      setData({ recipe: { ...data.recipe, is_saved: isSaved } });
    } catch (err) {
      setSaveError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (!data) {
    return error ? <ErrorMessage>{error}</ErrorMessage> : <Loading>Loading recipe...</Loading>;
  }

  const { recipe } = data;
  const allergens = [...new Set(recipe.ingredients.flatMap((ingredient) => ingredient.allergens))];
  const steps = (recipe.instructions || '').split('\n').filter((line) => line.trim());

  return (
    <section>
      <Link className="back-link detail-back" to={planId ? '/plans/' + planId : '/recipes'}>{planId ? '← Back to plan' : '← Back to recipes'}</Link>
      <div className="recipe-hero">
        <RecipeImage recipe={recipe} className="recipe-hero-image" alt={recipe.title} />
        <div>
          <h1>{recipe.title}</h1>
          <div className="actions">
            {[recipe.category, recipe.cuisine, recipe.prep_minutes + ' min', 'Serves ' + recipe.servings].filter(Boolean).map((tag) => <span className="badge" key={tag}>{tag}</span>)}
          </div>
          <p className="recipe-price"><strong>{money(recipe.cost_per_serving)}</strong> per serving</p>
          {recipe.description && <p className="muted">{recipe.description}</p>}
          {recipe.ingredients.length > 0 && (
            <p className="muted">{allergens.length > 0 ? 'Contains ' + allergens.join(', ') + '.' : 'No listed allergens.'} Always check the product label.</p>
          )}
          {recipe.nutrition && <p className="muted">About {recipe.nutrition.kcal} kcal, {recipe.nutrition.protein} g protein and {recipe.nutrition.carbs} g carbohydrates per serving (estimate).</p>}
          {recipe.equipment.length > 0 && <p className="muted">Cook it with: {recipe.equipment.map((tool) => labelOf(EQUIPMENT, tool).toLowerCase()).join(' or ')}.</p>}
          {recipe.status !== 'approved' && <p className="alert alert-warning">{recipe.status === 'pending' ? 'This recipe is waiting for an admin to approve it.' : 'This recipe was rejected, so shoppers cannot see it.'}</p>}
          <ErrorMessage>{saveError}</ErrorMessage>
          {user.role === 'shopper' && (
            <button type="button" className={recipe.is_saved ? 'btn btn-secondary' : 'btn btn-primary'} aria-pressed={recipe.is_saved} disabled={saving} onClick={handleSave}>
              {recipe.is_saved ? 'Remove from saved' : 'Save recipe'}
            </button>
          )}
          {user.role === 'admin' && <Link className="btn btn-secondary" to={'/recipes/' + recipe.id + '/edit'}>Edit recipe</Link>}
        </div>
      </div>
      <div className={mealId ? 'recipe-body with-swap' : 'recipe-body'}>
        <div>
          <h2>Ingredients</h2>
          {recipe.ingredients.length > 0 ? (
            <table className="plain-table">
              <thead><tr><th>Ingredient</th><th>For {count(recipe.servings, 'serving')}</th></tr></thead>
              <tbody>
                {recipe.ingredients.map((ingredient) => (
                  <tr key={ingredient.ingredient_id}><td>{ingredient.name}</td><td>{amount(ingredient.quantity, ingredient.unit)}</td></tr>
                ))}
              </tbody>
            </table>
          ) : <p className="muted">No ingredients have been added yet.</p>}
        </div>
        <div>
          <h2>Steps</h2>
          {steps.length > 0 ? <ol className="recipe-steps">{steps.map((line) => <li key={line}>{line}</li>)}</ol> : <p className="muted">No steps have been added yet.</p>}
        </div>
        {mealId && (
          <div className="card">
            <h2>Swap this meal</h2>
            <ErrorMessage>{swapError}</ErrorMessage>
            <MealSwap path={mealPath + '/options'} busy={swapping} onChoose={handleSwap} />
          </div>
        )}
      </div>
    </section>
  );
}
