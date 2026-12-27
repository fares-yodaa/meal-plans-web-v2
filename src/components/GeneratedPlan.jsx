import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, downloadFile } from '../api.js';
import { amount, capitalise, groupBy, money, people } from '../format.js';
import { PLAN_LENGTHS, labelOf } from '../options.js';
import BudgetBar, { budgetStatus } from './BudgetBar.jsx';
import { useConfirm } from './Dialog.jsx';
import FilterChips from './FilterChips.jsx';
import MealSwap from './MealSwap.jsx';
import PlanSteps from './PlanSteps.jsx';
import RecipeImage from './RecipeImage.jsx';
import ShareDialog from './ShareDialog.jsx';
import ShoppingList from './ShoppingList.jsx';
import StoreCompare from './StoreCompare.jsx';
import { ErrorMessage } from './Status.jsx';

function EditForm({ plan, busy, onSave, onCancel }) {
  const [name, setName] = useState(plan.name);
  const [budget, setBudget] = useState(String(plan.budget));
  const [error, setError] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    if (!name.trim()) {
      setError('Plan name is required.');
      return;
    }
    if (!/^\d+(\.\d{1,2})?$/.test(budget.trim()) || Number(budget) <= 0) {
      setError('Budget must be a number greater than 0 with at most two decimal places.');
      return;
    }
    setError('');
    onSave({ name: name.trim(), budget: Number(budget) });
  }

  return (
    <form className="card plan-edit-form" onSubmit={handleSubmit} noValidate>
      <h2>Edit plan</h2>
      <div className="form-row">
        <div className="field">
          <label htmlFor="edit-plan-name">Plan name</label>
          <input id="edit-plan-name" value={name} onChange={(event) => setName(event.target.value)} maxLength={200} />
        </div>
        <div className="field">
          <label htmlFor="edit-plan-budget">Budget (JOD)</label>
          <input id="edit-plan-budget" inputMode="decimal" value={budget} onChange={(event) => setBudget(event.target.value)} />
        </div>
      </div>
      <ErrorMessage>{error}</ErrorMessage>
      <div className="actions">
        <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? 'Saving...' : 'Save changes'}</button>
        <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={busy}>Cancel</button>
      </div>
    </form>
  );
}

function KitchenCard({ plan, busy, onUse }) {
  if (plan.kitchen_used.length === 0) {
    return null;
  }
  return (
    <div className="card kitchen-used">
      <h2>From your kitchen</h2>
      <p className="muted">You already have these, which saves about {money(plan.kitchen_saving)}.</p>
      <ul className="simple-list">
        {plan.kitchen_used.map((item) => (
          <li key={item.ingredientId}><span>{item.name}</span><strong>{amount(item.quantity, item.unit)}</strong></li>
        ))}
      </ul>
      {plan.kitchen_taken_at ? (
        <p className="muted">These amounts have been taken out of My Kitchen.</p>
      ) : (
        <button type="button" className="btn btn-secondary full-width" onClick={onUse} disabled={busy}>I used these, update My Kitchen</button>
      )}
    </div>
  );
}

export default function GeneratedPlan({ data, onChange }) {
  const { plan, supermarket, meals, shopping_items: items, total_cost: total, remaining_budget: remaining } = data;
  const navigate = useNavigate();
  const [confirm, confirmDialog] = useConfirm();
  const [editing, setEditing] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [week, setWeek] = useState(1);
  const [tab, setTab] = useState('meals');
  const [swapping, setSwapping] = useState(null);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const path = '/api/plans/' + plan.id;
  const status = budgetStatus(total, plan.budget);
  const weeks = [...new Set(meals.map((meal) => meal.week))];
  const storeName = plan.several_supermarkets ? 'several supermarkets' : supermarket?.name || 'a supermarket that has been removed';

  async function run(action, work) {
    setBusy(action);
    setError('');
    setSuccess('');
    try {
      await work();
      return true;
    } catch (err) {
      setError(err.message);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return false;
    } finally {
      setBusy('');
    }
  }

  function change(action, requestPath, method, body, message) {
    return run(action, async () => {
      await api(path + requestPath, { method, ...(body && { body: JSON.stringify(body) }) });
      onChange(await api(path));
      setSuccess(message);
    });
  }

  async function handleSave(changes) {
    if (await change('save', '', 'PUT', changes, 'Plan updated.')) {
      setEditing(false);
    }
  }

  async function handleSwap(recipe) {
    if (await change('swap', '/meals/' + swapping, 'PUT', { recipe_id: recipe.recipe_id }, 'Meal changed to ' + recipe.title + '. Your shopping list is updated.')) {
      setSwapping(null);
    }
  }

  function handleMove(store) {
    setSwapping(null);
    return change('move', '/supermarket', 'PUT', { supermarket_id: store.id }, 'Your plan now uses ' + (store.id ? store.name : 'several supermarkets') + '.');
  }

  function handleRegenerate() {
    run('regenerate', async () => {
      const result = await api(path + '/regenerate', { method: 'POST' });
      navigate('/plans/' + result.plan.id);
    });
  }

  async function handleDelete() {
    if (!(await confirm({ title: 'Delete this plan?', text: plan.name + ', its meals and its shopping list will be removed. This cannot be undone.', action: 'Delete plan' }))) {
      return;
    }
    run('delete', async () => {
      await api(path, { method: 'DELETE' });
      navigate('/plans');
    });
  }

  return (
    <section className="plan-detail-page">
      {confirmDialog}
      {sharing && <ShareDialog path={path} name={plan.name} onClose={() => setSharing(false)} />}
      <Link className="back-link detail-back" to="/plans">← Back to my plans</Link>
      <PlanSteps current={2} />
      <div className="page-header">
        <div>
          <h1 className="plan-title">{plan.name}</h1>
          <p className="page-description">
            {labelOf(PLAN_LENGTHS, plan.answers.days)}, {people(plan.people)}, shopping at {storeName}{supermarket && ', ' + supermarket.branch}
          </p>
        </div>
        <div className="actions">
          <button type="button" className="btn btn-primary" onClick={() => run('pdf', () => downloadFile(path + '/pdf', plan.name + '.pdf'))} disabled={busy !== ''}>
            {busy === 'pdf' ? 'Preparing...' : 'Download PDF'}
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => setSharing(true)} disabled={busy !== ''}>Share list</button>
          <button type="button" className="btn btn-secondary" onClick={handleRegenerate} disabled={busy !== ''}>
            {busy === 'regenerate' ? 'Making a new plan...' : 'Regenerate'}
          </button>
          {!editing && <button type="button" className="btn btn-secondary" onClick={() => setEditing(true)} disabled={busy !== ''}>Edit plan</button>}
          <button type="button" className="btn btn-danger-soft" onClick={handleDelete} disabled={busy !== ''}>Delete plan</button>
        </div>
      </div>

      {editing && <EditForm plan={plan} busy={busy !== ''} onSave={handleSave} onCancel={() => setEditing(false)} />}
      <ErrorMessage>{error}</ErrorMessage>
      {success && <p className="alert alert-success" role="status">{success}</p>}

      <div className="stat-cards">
        <div className="card stat-card"><span>Budget</span><strong>{money(plan.budget)}</strong></div>
        <div className="card stat-card"><span>Shopping list total</span><strong>{money(total)}</strong></div>
        <div className="card stat-card">
          <span>{remaining < 0 ? 'Over budget' : 'Left over'}</span>
          <strong>{money(Math.abs(remaining))}</strong>
          <span className={status.badgeClass}>{status.text}</span>
        </div>
      </div>
      <div className="plan-progress">
        <BudgetBar total={total} budget={plan.budget} />
        <p>{Math.round(status.percentage)}% of budget used. The total is the price of the full packs you need to buy.</p>
      </div>

      <div className="card plan-source">
        <span className="badge">{plan.source === 'ai' ? 'Chosen by AI' : 'EatEase planner'}</span>
        <p>{plan.source_note || 'Meals picked from what is in stock at ' + storeName + ', to fit your answers and budget.'}</p>
      </div>

      {plan.answers.allergies.length > 0 && (
        <p className="alert alert-warning">
          This plan leaves out recipes with {plan.answers.allergies.join(', ')}. Always check the label on the product before you eat it.
        </p>
      )}

      <div className="tabs plan-tabs">
        <button type="button" className={tab === 'meals' ? 'tab active' : 'tab'} aria-pressed={tab === 'meals'} onClick={() => setTab('meals')}>Meals</button>
        <button type="button" className={tab === 'shopping' ? 'tab active' : 'tab'} aria-pressed={tab === 'shopping'} onClick={() => setTab('shopping')}>Shopping list</button>
      </div>

      <div className={'two-column plan-detail-layout show-' + tab}>
        <div className="stack plan-meals">
          <h2 className="section-title detail-section-title">Meals</h2>
          {weeks.length > 1 && <FilterChips label="Week" options={weeks.map((number) => [number, 'Week ' + number])} value={week} onChange={setWeek} />}
          {groupBy(meals.filter((meal) => meal.week === week), 'day_of_week').map(([day, dayMeals]) => (
            <article className="card day-row" key={day}>
              <h3>{day}</h3>
              <div className="day-meals">
                {dayMeals.map((meal) => (
                  <div key={meal.id}>
                    <div className="meal-row">
                      <RecipeImage recipe={meal} className="meal-image" />
                      <div className="meal-info">
                        <strong><Link to={'/recipes/' + meal.recipe_id + (meal.is_leftover ? '' : '?plan=' + plan.id + '&meal=' + meal.id)}>{meal.title}</Link></strong>
                        <span>
                          {capitalise(meal.slot)}, {meal.is_leftover ? 'leftovers from the day before' : meal.prep_minutes + ' min, about ' + money(meal.cost)}
                        </span>
                        {(data.replacements || []).filter((item) => item.recipe_id === meal.recipe_id).map((item) => (
                          <span className="replacement-note" key={item.original}>
                            Note: This meal uses {item.replacement} instead of {item.original}.
                          </span>
                        ))}
                      </div>
                      {!meal.is_leftover && (
                        <button
                          type="button"
                          className="btn btn-secondary meal-remove"
                          disabled={busy !== ''}
                          aria-expanded={swapping === meal.id}
                          aria-label={'Swap ' + meal.title + ' on ' + day}
                          onClick={() => setSwapping(swapping === meal.id ? null : meal.id)}
                        >
                          {swapping === meal.id ? 'Close' : 'Swap'}
                        </button>
                      )}
                    </div>
                    {swapping === meal.id && <MealSwap path={path + '/meals/' + meal.id + '/options'} busy={busy !== ''} onChoose={handleSwap} />}
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>

        <div className="stack plan-shopping">
          <ShoppingList items={items} byStore={plan.several_supermarkets} path={path} onChange={(next) => onChange({ ...data, shopping_items: next })} />
          <KitchenCard plan={plan} busy={busy !== ''} onUse={() => change('kitchen', '/use-kitchen', 'POST', null, 'My Kitchen is updated.')} />
          <StoreCompare path={path} busy={busy !== ''} onMove={handleMove} version={total + '-' + plan.budget + '-' + supermarket?.id} />
        </div>
      </div>
    </section>
  );
}
