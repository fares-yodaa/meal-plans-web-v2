import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { count, money, people as peopleText } from '../format.js';
import BudgetBar from '../components/BudgetBar.jsx';

export default function PlansPage() {
  const [plans, setPlans] = useState([]);
  const [form, setForm] = useState({ name: '', budget: '', people: '1' });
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
    if (!window.confirm('Delete ' + plan.name + ' and its meals?')) {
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

  return (
    <section className="plans-page">
      <div className="page-header">
        <div>
          <h1>My Plans</h1>
          <p className="page-description">Create meal plans and keep track of what you spend.</p>
        </div>
      </div>

      <div className="card generate-card">
        <div>
          <h2>Get a plan made for you</h2>
          <p className="muted">Tell EatEase about your household, budget and supermarket. It chooses the meals and writes the shopping list.</p>
        </div>
        <Link to="/plans/new" className="btn btn-primary">Generate a Plan</Link>
      </div>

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
              {saving ? 'Creating...' : 'Create Plan'}
            </button>
          </div>
          {formError && <p className="error error-banner add-error" role="alert">{formError}</p>}
        </form>
      </div>

      <div className="plans-list-header">
        <h2>Your Plans</h2>
        {!loading && !error && (
          <span className="badge">{count(plans.length, 'plan')}</span>
        )}
      </div>

      {deleteError && <p className="error error-banner" role="alert">{deleteError}</p>}
      {loading ? (
        <p className="status-message" role="status">Loading plans...</p>
      ) : error ? (
        <p className="error error-banner" role="alert">{error}</p>
      ) : plans.length === 0 ? (
        <div className="card empty-state">
          <h2>No meal plans yet</h2>
          <p className="muted">Create a plan above to get started.</p>
        </div>
      ) : (
        <div className="plans-grid">
          {plans.map((plan) => {
            const total = Number(plan.total_cost);
            const budget = Number(plan.budget);
            const percentage = budget > 0 ? (total / budget) * 100 : 0;
            const remaining = budget - total;

            return (
              <article className="card plan-card" key={plan.id}>
                <div className="plan-card-header">
                  <h3><Link to={'/plans/' + plan.id}>{plan.name}</Link></h3>
                  <span className="badge">{peopleText(plan.people)}</span>
                </div>

                <p className="muted plan-card-source">
                  {plan.source === 'manual' ? 'Meals chosen by you' : (plan.source === 'ai' ? 'Chosen by AI' : 'EatEase planner') + ', ' + plan.supermarket_name}
                </p>

                <div className="plan-card-cost">
                  <strong>{money(total)}</strong>
                  <span>of {money(budget)}</span>
                </div>

                <BudgetBar total={total} budget={budget} label={'Budget used for ' + plan.name} mini />

                <div className="plan-card-summary">
                  <span>{Math.round(percentage)}% of budget used</span>
                  <span>{remaining >= 0 ? money(remaining) + ' remaining' : money(Math.abs(remaining)) + ' over budget'}</span>
                </div>

                <div className="actions plan-card-actions">
                  <Link className="btn btn-primary" to={'/plans/' + plan.id}>Open Plan</Link>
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
    </section>
  );
}
