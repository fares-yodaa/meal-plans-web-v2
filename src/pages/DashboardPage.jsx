import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';

function money(value) {
  return Number(value).toFixed(2) + ' JOD';
}

function people(value) {
  return value + (Number(value) === 1 ? ' person' : ' people');
}

export default function DashboardPage() {
  const { user } = useAuth();
  const isAdmin = user.role === 'admin';
  const [plans, setPlans] = useState([]);
  const [counts, setCounts] = useState({ users: 0, recipes: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      setLoading(true);
      setError('');
      try {
        if (isAdmin) {
          const [usersData, recipesData] = await Promise.all([
            api('/api/users'),
            api('/api/recipes')
          ]);
          if (active) {
            setCounts({
              users: usersData.users.length,
              recipes: recipesData.recipes.length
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
  }, [isAdmin, user.id]);

  const latest = plans[0];
  const otherPlans = plans.slice(1);
  const total = latest ? Number(latest.total_cost) : 0;
  const budget = latest ? Number(latest.budget) : 0;
  const percentage = budget > 0 ? (total / budget) * 100 : 0;
  const remaining = budget - total;

  let badgeClass = 'badge';
  let badgeText = 'Within budget';
  if (percentage > 100) {
    badgeClass = 'badge badge-danger';
    badgeText = 'Over budget';
  } else if (percentage >= 90) {
    badgeClass = 'badge badge-warning';
    badgeText = percentage === 100 ? 'Budget reached' : 'Near budget';
  }

  return (
    <section>
      <div className="page-header dashboard-header">
        <div>
          <h1>Welcome back, {user.name}</h1>
          <p className="muted">
            {isAdmin ? 'Manage your EatEase users and recipes.' : 'Here is an overview of your meal plans and spending.'}
          </p>
        </div>
        {!isAdmin && (
          <Link to="/plans" className="btn btn-primary">New plan</Link>
        )}
      </div>

      {loading ? (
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
          <p className="muted">Set a budget and choose meals you enjoy. Your plans and spending will appear here.</p>
          <Link to="/plans" className="btn btn-primary">Create your first plan</Link>
        </div>
      ) : (
        <>
          <article className="card dashboard-latest">
            <div className="dashboard-row">
              <div>
                <p className="dashboard-label">Latest plan</p>
                <h2>{latest.name}</h2>
              </div>
              <span className={badgeClass}>{badgeText}</span>
            </div>

            <div className="dashboard-cost">
              <strong>{money(total)}</strong>
              <span className="muted">of {money(budget)} budget</span>
            </div>

            <div
              className="budget-bar"
              role="progressbar"
              aria-label="Budget used"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(Math.min(percentage, 100))}
            >
              <div
                className={percentage > 100 ? 'budget-fill over-budget' : percentage >= 90 ? 'budget-fill near-budget' : 'budget-fill'}
                style={{ width: Math.min(Math.max(percentage, 0), 100) + '%' }}
              />
            </div>

            <div className="dashboard-summary">
              <span>{Math.round(percentage)}% of budget used</span>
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
