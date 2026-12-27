import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';

const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

function money(value) {
  return Number(value).toFixed(2) + ' JOD';
}

export default function PlanDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [recipes, setRecipes] = useState([]);
  const [name, setName] = useState('');
  const [budget, setBudget] = useState('');
  const [people, setPeople] = useState('1');
  const [editing, setEditing] = useState(false);
  const [editError, setEditError] = useState('');
  const [success, setSuccess] = useState('');
  const [recipeId, setRecipeId] = useState('');
  const [day, setDay] = useState('Monday');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [addError, setAddError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadPlan() {
      setLoading(true);
      setError('');
      try {
        const [planData, recipeData] = await Promise.all([
          api('/api/plans/' + id),
          api('/api/recipes')
        ]);
        if (active) {
          setData(planData);
          setName(planData.plan.name);
          setRecipes(recipeData.recipes);
        }
      } catch (err) {
        if (active) {
          setError(err.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadPlan();
    return () => {
      active = false;
    };
  }, [id]);

  async function reloadPlan() {
    const planData = await api('/api/plans/' + id);
    setData(planData);
  }

  function openEdit() {
    setName(data.plan.name);
    setBudget(String(Number(data.plan.budget)));
    setPeople(String(data.plan.people));
    setEditError('');
    setActionError('');
    setSuccess('');
    setEditing(true);
  }

  async function handleEdit(event) {
    event.preventDefault();
    setEditError('');
    const budgetValue = Number(budget);
    const peopleValue = Number(people);

    if (!name.trim() || name.trim().length > 200) {
      setEditError('Plan name is required and must be 200 characters or fewer.');
      return;
    }
    if (!budget.trim() || !Number.isFinite(budgetValue) || budgetValue <= 0 || budgetValue > 99999999.99) {
      setEditError('Budget must be a number greater than 0 and no more than 99999999.99.');
      return;
    }
    if (Number(budgetValue.toFixed(2)) !== budgetValue) {
      setEditError('Budget can have at most two decimal places.');
      return;
    }
    if (!Number.isInteger(peopleValue) || peopleValue < 1 || peopleValue > 2147483647) {
      setEditError('Number of people must be a positive whole number.');
      return;
    }

    setBusy(true);
    try {
      const result = await api('/api/plans/' + id, {
        method: 'PUT',
        body: JSON.stringify({ name: name.trim(), budget: budgetValue, people: peopleValue })
      });
      const updatedTotal = meals.reduce((sum, meal) => sum + Number(meal.cost_per_serving) * Number(result.plan.people), 0);
      setData((current) => ({
        ...current,
        plan: result.plan,
        total_cost: Math.round(updatedTotal * 100) / 100,
        remaining_budget: Math.round((Number(result.plan.budget) - updatedTotal) * 100) / 100
      }));
      setEditing(false);
      setSuccess('Plan updated.');
      try {
        await reloadPlan();
      } catch {
        setActionError('The plan was saved, but the latest details could not be loaded. Refresh the page to try again.');
      }
    } catch (err) {
      setEditError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm('Delete ' + data.plan.name + ' and its meals?')) {
      return;
    }

    setBusy(true);
    setActionError('');
    try {
      await api('/api/plans/' + id, { method: 'DELETE' });
      navigate('/plans');
    } catch (err) {
      setActionError(err.message);
      setBusy(false);
    }
  }

  async function handleAdd(event) {
    event.preventDefault();
    setAddError('');
    if (!recipeId) {
      setAddError('Please choose a recipe.');
      return;
    }

    setBusy(true);
    try {
      await api('/api/plans/' + id + '/meals', {
        method: 'POST',
        body: JSON.stringify({ recipe_id: Number(recipeId), day_of_week: day })
      });
      setRecipeId('');
      await reloadPlan();
    } catch (err) {
      setAddError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleRemove(mealId) {
    setBusy(true);
    setActionError('');
    setAddError('');
    try {
      const result = await api('/api/plans/' + id + '/meals/' + mealId, { method: 'DELETE' });
      setData((current) => ({
        ...current,
        meals: current.meals.filter((meal) => meal.id !== mealId),
        total_cost: result.total_cost,
        remaining_budget: result.remaining_budget
      }));
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return <p className="status-message" role="status">Loading plan...</p>;
  }

  if (error) {
    return (
      <section>
        <p><Link className="back-link" to="/plans">Back to My Plans</Link></p>
        <p className="error error-banner" role="alert">{error}</p>
      </section>
    );
  }

  const { plan, meals, total_cost, remaining_budget } = data;
  const percentage = Number(plan.budget) > 0 ? (Number(total_cost) / Number(plan.budget)) * 100 : 0;
  const selectedRecipe = recipes.find((recipe) => String(recipe.id) === String(recipeId));
  const fillClass = percentage > 100 ? 'budget-fill over-budget' : percentage >= 90 ? 'budget-fill near-budget' : 'budget-fill';
  const badgeClass = percentage > 100 ? 'badge badge-danger' : percentage >= 90 ? 'badge badge-warning' : 'badge';
  const badgeText = percentage > 100 ? 'Over budget' : percentage === 100 ? 'Budget reached' : percentage >= 90 ? 'Near budget' : 'Within budget';

  return (
    <section className="plan-detail-page">
      <Link className="back-link detail-back" to="/plans">← Back to My Plans</Link>
      <div className="page-header">
        <h1 className="plan-title">{plan.name}</h1>
        <div className="actions">
          {!editing && (
            <button type="button" className="btn btn-secondary" onClick={openEdit} disabled={busy}>Edit Plan</button>
          )}
          <button type="button" className="btn btn-danger-soft" onClick={handleDelete} disabled={busy}>Delete Plan</button>
        </div>
      </div>

      {editing && (
        <form className="card plan-edit-form" onSubmit={handleEdit} noValidate>
          <h2>Edit Plan</h2>
          <div className="plan-edit-fields">
            <div className="field">
              <label htmlFor="edit-plan-name">Plan name</label>
              <input id="edit-plan-name" value={name} onChange={(event) => setName(event.target.value)} maxLength={200} required />
            </div>
            <div className="field">
              <label htmlFor="edit-plan-budget">Budget (JOD)</label>
              <input id="edit-plan-budget" type="text" inputMode="decimal" value={budget} onChange={(event) => setBudget(event.target.value)} required />
            </div>
            <div className="field">
              <label htmlFor="edit-plan-people">Number of people</label>
              <input id="edit-plan-people" type="text" inputMode="numeric" value={people} onChange={(event) => setPeople(event.target.value)} required />
            </div>
          </div>
          {editError && <p className="error error-banner" role="alert">{editError}</p>}
          <div className="actions">
            <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? 'Saving...' : 'Save Changes'}</button>
            <button type="button" className="btn btn-secondary" onClick={() => setEditing(false)} disabled={busy}>Cancel</button>
          </div>
        </form>
      )}

      {actionError && <p className="error error-banner" role="alert">{actionError}</p>}
      {success && <p className="alert alert-success" role="status">{success}</p>}

      <div className="card plan-overview">
        <div className="plan-overview-header">
          <h2>Budget Overview</h2>
          <span className={badgeClass}>{badgeText}</span>
        </div>
        <div className="plan-overview-stats">
          <div>
            <span>Spent</span>
            <strong>{money(total_cost)}</strong>
          </div>
          <div>
            <span>{Number(remaining_budget) < 0 ? 'Over budget' : 'Remaining'}</span>
            <strong>{money(Math.abs(Number(remaining_budget)))}</strong>
          </div>
          <div>
            <span>Budget</span>
            <strong>{money(plan.budget)}</strong>
          </div>
          <div>
            <span>People</span>
            <strong>{plan.people}</strong>
          </div>
        </div>
        <div
          className="budget-bar"
          role="progressbar"
          aria-label="Budget used"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(Math.min(Math.max(percentage, 0), 100))}
        >
          <div className={fillClass} style={{ width: Math.min(Math.max(percentage, 0), 100) + '%' }} />
        </div>
        <div className="plan-overview-footer">
          <span>{Math.round(percentage)}% of budget used</span>
          <span>Meal cost = cost per serving × number of people</span>
        </div>
      </div>

      <div className="two-column plan-detail-layout">
        <div className="stack">
          <h2 className="section-title detail-section-title">Meals by Day</h2>
          {meals.length === 0 ? (
            <div className="card empty-state">
              <h2>No meals added yet</h2>
              <p className="muted">Choose a recipe and a day to start your plan.</p>
            </div>
          ) : (
            days.filter((item) => meals.some((meal) => meal.day_of_week === item)).map((item) => {
              const dayMeals = meals.filter((meal) => meal.day_of_week === item);
              const dayTotal = dayMeals.reduce((sum, meal) => sum + Number(meal.cost_per_serving) * Number(plan.people), 0);
              return (
                <article className="card day-card" key={item}>
                  <div className="day-card-header">
                    <h3>{item}</h3>
                    <span>{money(dayTotal)}</span>
                  </div>
                  {dayMeals.map((meal) => (
                    <div className="meal-row" key={meal.id}>
                      {meal.image_url ? (
                        <img className="meal-image" src={meal.image_url} alt="" />
                      ) : (
                        <div className="meal-image recipe-placeholder" aria-hidden="true">E</div>
                      )}
                      <div className="meal-info">
                        <strong>{meal.title}</strong>
                        <span>{money(Number(meal.cost_per_serving) * Number(plan.people))}</span>
                      </div>
                      <button
                        type="button"
                        className="btn btn-danger-soft meal-remove"
                        disabled={busy}
                        onClick={() => handleRemove(meal.id)}
                        aria-label={'Remove ' + meal.title + ' from ' + item}
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </article>
              );
            })
          )}
        </div>

        <div className="card add-meal-card">
          <h2>Add a Recipe</h2>
          <form onSubmit={handleAdd} noValidate>
            <div className="add-meal-fields">
              <div className="field">
                <label htmlFor="day">Day</label>
                <select id="day" value={day} onChange={(event) => setDay(event.target.value)}>
                  {days.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
              </div>
              <div className="field">
                <label htmlFor="recipe">Recipe</label>
                <select id="recipe" value={recipeId} onChange={(event) => setRecipeId(event.target.value)}>
                  <option value="">Choose a recipe</option>
                  {recipes.map((recipe) => (
                    <option key={recipe.id} value={recipe.id}>
                      {recipe.title} - {money(Number(recipe.cost_per_serving) * Number(plan.people))}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            {selectedRecipe && (
              <p className="selected-meal-cost">
                {money(selectedRecipe.cost_per_serving)} × {plan.people} = <strong>{money(Number(selectedRecipe.cost_per_serving) * Number(plan.people))}</strong>
              </p>
            )}
            {recipes.length === 0 && <p>No recipes available.</p>}
            <button className="btn btn-primary full-width" type="submit" disabled={busy || recipes.length === 0}>Add to Plan</button>
            {addError && <p className="error error-banner add-error" role="alert">{addError}</p>}
          </form>
        </div>
      </div>
    </section>
  );
}
