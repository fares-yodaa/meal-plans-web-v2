import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { money, people as peopleText } from '../format.js';
import { PLAN_LENGTHS, labelOf } from '../options.js';
import FilterChips from '../components/FilterChips.jsx';
import { useConfirm } from '../components/Dialog.jsx';
import BudgetBar, { budgetStatus } from '../components/BudgetBar.jsx';

const DAY = 24 * 60 * 60 * 1000;

const filters = {
  all: { label: 'All', test: () => true },
  week: { label: 'Last 7 days', test: (plan) => Date.now() - new Date(plan.created_at) < 7 * DAY },
  month: { label: 'Last 30 days', test: (plan) => Date.now() - new Date(plan.created_at) < 30 * DAY },
  under: { label: 'Under budget', test: (plan) => Number(plan.total_cost) <= Number(plan.budget) }
};

export default function PlansPage() {
  const [confirm, confirmDialog] = useConfirm();
  const [plans, setPlans] = useState([]);
  const [form, setForm] = useState({ name: '', budget: '', people: '1' });
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    async function loadPlans() {
      try {
        const data = await api('/api/plans');
        setPlans(data.plans);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadPlans();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleCreate(event) {
    event.preventDefault();
    setFormError('');

    const name = form.name.trim();
    const budget = Number(form.budget);
    const people = Number(form.people);

    if (!name || name.length > 200) {
      setFormError('Plan name is required and must be 200 characters or fewer.');
      return;
    }
    if (!form.budget.trim() || !Number.isFinite(budget) || budget <= 0 || budget > 99999999.99) {
      setFormError('Budget must be a number greater than 0 and no more than 99999999.99.');
      return;
    }
    if (Number(budget.toFixed(2)) !== budget) {
      setFormError('Budget can have at most two decimal places.');
      return;
    }
    if (!Number.isInteger(people) || people < 1 || people > 2147483647) {
      setFormError('Number of people must be a positive whole number.');
      return;
    }

    setSaving(true);
    try {
      const data = await api('/api/plans', {
        method: 'POST',
        body: JSON.stringify({ name, budget, people })
      });
      setPlans((current) => [{ ...data.plan, total_cost: 0 }, ...current]);
      setForm({ name: '', budget: '', people: '1' });
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(plan) {
    if (!(await confirm({ title: 'Delete this plan?', text: plan.name + ' and its meals will be removed. This cannot be undone.', action: 'Delete plan' }))) {
      return;
    }

    setDeleting(plan.id);
    setDeleteError('');
    try {
      await api('/api/plans/' + plan.id, { method: 'DELETE' });
      setPlans((current) => current.filter((item) => item.id !== plan.id));
    } catch (err) {
      setDeleteError(err.message);
    } finally {
      setDeleting(null);
    }
  }

  const shown = plans.filter(filters[filter].test);

  return (
    <section className="plans-page">
      {confirmDialog}
      <div className="page-header">
        <div>
          <h1>My saved plans</h1>
          <p className="page-description">Every plan you make is saved here. Open one to see its meals and shopping list.</p>
        </div>
        <Link to="/plans/new" className="btn btn-primary">+ New plan</Link>
      </div>

      {plans.length > 0 && (
        <FilterChips label="Show plans" value={filter} onChange={setFilter} options={Object.entries(filters).map(([key, item]) => [key, item.label + (key === 'all' ? ' (' + plans.length + ')' : '')])} />
      )}

      {deleteError && <p className="error error-banner" role="alert">{deleteError}</p>}
      {loading ? (
        <p className="status-message" role="status">Loading plans...</p>
      ) : error ? (
        <p className="error error-banner" role="alert">{error}</p>
      ) : plans.length === 0 ? (
        <div className="empty-state empty-dashed">
          <h2>No saved plans yet</h2>
          <p className="muted">Set your budget and answer a few quick questions. EatEase will build meals that stay under your limit.</p>
          <Link to="/plans/new" className="btn btn-primary">Create my first plan</Link>
        </div>
      ) : shown.length === 0 ? (
        <div className="empty-state empty-dashed">
          <h2>No plans match this filter</h2>
          <p className="muted">Choose another filter to see more plans.</p>
        </div>
      ) : (
        <div className="plans-grid">
          {shown.map((plan) => {
            const total = Number(plan.total_cost);
            const budget = Number(plan.budget);
            const status = budgetStatus(total, budget);
            const remaining = budget - total;

            return (
              <article className="card plan-card" key={plan.id}>
                <div className="plan-card-header">
                  <h3><Link to={'/plans/' + plan.id}>{plan.name}</Link></h3>
                  <span className={status.badgeClass}>{status.text}</span>
                </div>

                <p className="muted plan-card-source">
                  {plan.source === 'manual' ? 'Meals chosen by you' : (plan.source === 'ai' ? 'Chosen by AI' : 'EatEase planner') + ', ' + (plan.several_supermarkets ? 'several supermarkets' : plan.supermarket_name || 'supermarket removed') + ', ' + labelOf(PLAN_LENGTHS, plan.days)}, {peopleText(plan.people)}
                </p>

                <div className="plan-card-cost">
                  <strong>{money(total)}</strong>
                  <span>of {money(budget)}</span>
                </div>

                <BudgetBar total={total} budget={budget} label={'Budget used for ' + plan.name} mini />

                <div className="plan-card-summary">
                  <span>{Math.round(status.percentage)}% of budget used</span>
                  <span>{remaining >= 0 ? money(remaining) + ' remaining' : money(Math.abs(remaining)) + ' over budget'}</span>
                </div>

                <div className="actions plan-card-actions">
                  <Link className="btn btn-secondary" to={'/plans/' + plan.id}>Open</Link>
                  <button
                    type="button"
                    className="btn btn-danger-soft"
                    disabled={deleting !== null}
                    onClick={() => handleDelete(plan)}
                  >
                    {deleting === plan.id ? 'Deleting...' : 'Delete'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <div className="card create-plan-card">
        <h2>Or choose the meals yourself</h2>
        <form onSubmit={handleCreate} noValidate>
          <div className="create-plan-fields">
            <div className="field">
              <label htmlFor="plan-name">Plan name</label>
              <input id="plan-name" name="name" placeholder="e.g. Weekly meals" value={form.name} onChange={handleChange} required />
            </div>
            <div className="field">
              <label htmlFor="plan-budget">Budget (JOD)</label>
              <input id="plan-budget" name="budget" type="text" inputMode="decimal" placeholder="30.00" value={form.budget} onChange={handleChange} required />
            </div>
            <div className="field">
              <label htmlFor="plan-people">Number of people</label>
              <input id="plan-people" name="people" type="text" inputMode="numeric" value={form.people} onChange={handleChange} required />
            </div>
            <button className="btn btn-primary create-plan-submit" type="submit" disabled={saving || loading}>
              {saving ? 'Creating...' : 'Create plan'}
            </button>
          </div>
          {formError && <p className="error error-banner add-error" role="alert">{formError}</p>}
        </form>
      </div>
    </section>
  );
}
