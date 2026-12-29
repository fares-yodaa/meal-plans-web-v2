import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api, downloadFile } from '../api.js';
import { useLoad } from '../useLoad.js';
import { capitalise, count, shortDate } from '../format.js';
import PlansChart from './PlansChart.jsx';
import { ErrorMessage, Loading } from './Status.jsx';

const review = {
  supermarket: (id, approve) => ['/api/supermarkets/' + id, approve ? 'active' : 'rejected'],
  recipe: (id, approve) => ['/api/recipes/' + id + '/status', approve ? 'approved' : 'rejected']
};

function pendingText(pending) {
  const stores = pending.filter((item) => item.type === 'supermarket').length;
  return count(stores, 'supermarket') + ', ' + count(pending.length - stores, 'recipe');
}

export default function AdminDashboard() {
  const { data, error, reload } = useLoad('/api/admin/summary');
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');

  async function run(work) {
    setBusy(true);
    setActionError('');
    try {
      await work();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function handleReview(item, approve) {
    const [path, status] = review[item.type](item.id, approve);
    run(async () => {
      await api(path, { method: 'PATCH', body: JSON.stringify({ status }) });
      reload();
    });
  }

  if (!data) {
    return error ? <ErrorMessage>{error}</ErrorMessage> : <Loading>Loading dashboard...</Loading>;
  }

  const { totals, pending, activity, weeks } = data;
  const stats = [
    ['Users', totals.users, '+' + totals.new_users + ' this week', '/users'],
    ['Active supermarkets', totals.supermarkets, count(totals.plans, 'plan') + ' made so far', '/supermarkets'],
    ['Pending approvals', pending.length, pendingText(pending)],
    ['Recipes', totals.recipes, count(totals.new_recipes, 'recipe') + ' added this month', '/recipes']
  ];

  return (
    <>
      <div className="dashboard-tools">
        <button type="button" className="btn btn-secondary" disabled={busy} onClick={() => run(() => downloadFile('/api/admin/report.csv', 'eatease-report.csv'))}>Export report</button>
      </div>
      <ErrorMessage>{actionError}</ErrorMessage>
      <div className="stat-cards">
        {stats.map(([label, value, note, path]) => (
          <div className="card stat-card" key={label}>
            <span>{path ? <Link to={path}>{label}</Link> : label}</span>
            <strong>{value}</strong>
            <span className="muted">{note}</span>
          </div>
        ))}
      </div>

      <section className="dashboard-other">
        <h2>Pending approvals</h2>
        {pending.length === 0 ? (
          <p className="card muted">Nothing is waiting for approval.</p>
        ) : (
          <div className="card table-wrapper data-table">
            <table>
              <thead>
                <tr><th>Name</th><th>Type</th><th>Submitted</th><th><span className="sr-only">Actions</span></th></tr>
              </thead>
              <tbody>
                {pending.map((item) => (
                  <tr key={item.type + item.id}>
                    <td data-label="Name">{item.type === 'recipe' ? <Link to={'/recipes/' + item.id}><strong>{item.name}</strong></Link> : <strong>{item.name}</strong>}</td>
                    <td data-label="Type"><span className="badge">{capitalise(item.type)}</span></td>
                    <td data-label="Submitted">{shortDate(item.created_at)}</td>
                    <td data-label="Actions">
                      <div className="actions table-actions">
                        <button type="button" className="btn btn-primary" disabled={busy} onClick={() => handleReview(item, true)} aria-label={'Approve ' + item.name}>Approve</button>
                        <button type="button" className="btn btn-secondary" disabled={busy} onClick={() => handleReview(item, false)} aria-label={'Reject ' + item.name}>Reject</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="two-column dashboard-split">
        <section className="card">
          <h2>Plans generated per week</h2>
          <PlansChart weeks={weeks} />
        </section>
        <section className="card">
          <h2>Recent activity</h2>
          {activity.length === 0 ? <p className="muted">New accounts, plans and approvals will appear here.</p> : (
            <ul className="simple-list activity-list">
              {activity.map((item) => (
                <li key={item.id}>
                  <span><strong>{item.user_name || 'Deleted account'}</strong> {item.message}</span>
                  <span className="muted">{shortDate(item.created_at)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
