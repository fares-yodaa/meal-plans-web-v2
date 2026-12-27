import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import { count, money, people } from '../format.js';
import BudgetBar, { budgetStatus } from '../components/BudgetBar.jsx';
import StoreDashboard from '../components/StoreDashboard.jsx';

const intros = {
  shopper: 'Here is an overview of your meal plans and spending.',
  supermarket: 'Here is how your supermarket is doing on EatEase.',
  admin: 'Manage your EatEase users, supermarkets and recipes.'
};

export default function DashboardPage() {
  const { user } = useAuth();
  const isAdmin = user.role === 'admin';
  const isStore = user.role === 'supermarket';
  const [plans, setPlans] = useState([]);
  const [counts, setCounts] = useState({ users: 0, recipes: 0, supermarkets: 0, pending: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isStore) {
      return undefined;
    }
    let active = true;

    async function loadDashboard() {
      setLoading(true);
      setError('');
      try {
        if (isAdmin) {
          const [usersData, recipesData, storesData] = await Promise.all([
            api('/api/users'),
            api('/api/recipes'),
            api('/api/supermarkets')
          ]);
          if (active) {
            setCounts({
              users: usersData.users.length,
              recipes: recipesData.recipes.length,
              supermarkets: storesData.supermarkets.length,
              pending: storesData.supermarkets.filter((store) => store.status === 'pending').length
            });
          }
        } else {
          const data = await api('/api/plans');
          if (active) {
            const sorted = [...data.plans].sort((a, b) => b.id - a.id);
            setPlans(sorted);
          }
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

    loadDashboard();
    return () => {
      active = false;
    };
  }, [isAdmin, isStore, user.id]);

  const latest = plans[0];
  const otherPlans = plans.slice(1);
  const total = latest ? Number(latest.total_cost) : 0;
  const budget = latest ? Number(latest.budget) : 0;
  const remaining = budget - total;

  const status = budgetStatus(total, budget);

  return (
    <section>
      <div className="page-header dashboard-header">
        <div>
          <h1>Welcome back, {user.name}</h1>
          <p className="muted">
            {intros[user.role]}
          </p>
        </div>
        {user.role === 'shopper' && (
          <Link to="/plans/new" className="btn btn-primary">New plan</Link>
        )}
      </div>

      {isStore ? (
        <StoreDashboard />
      ) : loading ? (
        <p>Loading dashboard...</p>
      ) : error ? (
        <p className="error error-banner" role="alert">{error}</p>
      ) : isAdmin ? (
        <div className="dashboard-stats">
          <article className="card dashboard-stat">
            <h2>Total Users</h2>
            <p className="stat-number">{counts.users}</p>
            <p className="muted">People with an EatEase account.</p>
            <div className="actions dashboard-actions">
              <Link to="/users" className="btn btn-primary">Manage Users</Link>
            </div>
          </article>
          <article className="card dashboard-stat">
            <h2>Supermarkets</h2>
            <p className="stat-number">{counts.supermarkets}</p>
            <p className="muted">{counts.pending === 0 ? 'All supermarkets are reviewed.' : count(counts.pending, 'supermarket') + ' waiting for approval.'}</p>
            <div className="actions dashboard-actions">
              <Link to="/supermarkets" className="btn btn-primary">Manage Supermarkets</Link>
            </div>
          </article>
          <article className="card dashboard-stat">
            <h2>Total Recipes</h2>
            <p className="stat-number">{counts.recipes}</p>
            <p className="muted">Recipes available for meal planning.</p>
            <div className="actions dashboard-actions">
              <Link to="/recipes" className="btn btn-primary">Manage Recipes</Link>
              <Link to="/recipes/new" className="btn btn-secondary">Add Recipe</Link>
            </div>
          </article>
        </div>
      ) : plans.length === 0 ? (
        <div className="card dashboard-empty">
          <h2>Your first meal plan starts here</h2>
          <p className="muted">Answer a few questions and get a plan with a shopping list that fits your budget.</p>
          <Link to="/plans/new" className="btn btn-primary">Create your first plan</Link>
        </div>
      ) : (
        <>
          <article className="card dashboard-latest">
            <div className="dashboard-row">
              <div>
                <p className="dashboard-label">Latest plan</p>
                <h2>{latest.name}</h2>
              </div>
              <span className={status.badgeClass}>{status.text}</span>
            </div>

            <div className="dashboard-cost">
              <strong>{money(total)}</strong>
              <span className="muted">of {money(budget)} budget</span>
            </div>

            <BudgetBar total={total} budget={budget} />

            <div className="dashboard-summary">
              <span>{Math.round(status.percentage)}% of budget used</span>
              <span>
                {remaining >= 0 ? money(remaining) + ' remaining' : money(Math.abs(remaining)) + ' over budget'}
              </span>
              <span>{people(latest.people)}</span>
            </div>

            <div className="dashboard-actions">
              <Link to={'/plans/' + latest.id} className="btn btn-primary">Open Plan</Link>
            </div>
          </article>

          <section className="dashboard-other">
            <div className="dashboard-row">
              <h2>Other plans</h2>
              <Link to="/plans" className="back-link">View all plans</Link>
            </div>
            {otherPlans.length === 0 ? (
              <p className="card muted">You don't have any other plans yet. Create another plan whenever you need one.</p>
            ) : (
              <div className="stack">
                {otherPlans.map((plan) => (
                  <article className="card dashboard-plan" key={plan.id}>
                    <div className="dashboard-plan-details">
                      <h3>
                        <Link to={'/plans/' + plan.id}>{plan.name}</Link>
                      </h3>
                      <p className="muted">
                        {money(plan.total_cost)} of {money(plan.budget)} | {people(plan.people)}
                      </p>
                    </div>
                    <Link to={'/plans/' + plan.id} className="btn btn-secondary">Open Plan</Link>
                  </article>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </section>
  );
}
