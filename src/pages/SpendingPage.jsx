import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLoad } from '../useLoad.js';
import { money } from '../format.js';
import SpendingChart from '../components/SpendingChart.jsx';
import { ErrorMessage, Loading } from '../components/Status.jsx';

function CostBars({ title, rows }) {
  const highest = Math.max(...rows.map((row) => row.planned));
  return (
    <div className="card">
      <h2>{title}</h2>
      <ul className="cost-bars">
        {rows.map((row) => (
          <li key={row.label}>
            <span>{row.label}</span>
            <strong>{money(row.planned)}</strong>
            <span className="cost-bar" style={{ width: (row.planned / highest) * 100 + '%' }} />
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function SpendingPage() {
  const [weeks, setWeeks] = useState('8');
  const { data, error, loading } = useLoad('/api/spending?weeks=' + weeks);

  return (
    <section className="spending-page">
      <div className="page-header">
        <div>
          <h1>Spending</h1>
          <p className="page-description">Planned cost of your generated plans compared with your budgets.</p>
        </div>
      </div>
      <div className="spending-filter">
        <label htmlFor="weeks">Show</label>
        <select id="weeks" value={weeks} onChange={(event) => setWeeks(event.target.value)}>
          <option value="4">Last 4 weeks</option>
          <option value="8">Last 8 weeks</option>
          <option value="12">Last 12 weeks</option>
        </select>
      </div>

      <ErrorMessage>{error}</ErrorMessage>
      {!data && loading && <Loading>Loading your spending...</Loading>}
      {data && data.summary.plans === 0 && (
        <div className="card empty-state">
          <h2>No generated plans in this time</h2>
          <p className="muted">Generate a plan and its planned cost will appear here.</p>
          <Link to="/plans/new" className="btn btn-primary">Generate a Plan</Link>
        </div>
      )}
      {data && data.summary.plans > 0 && (
        <div className={loading ? 'spending-results refreshing' : 'spending-results'}>
          <div className="card">
            <div className="plan-overview-stats spending-stats">
              <div><span>Planned cost</span><strong>{money(data.summary.planned)}</strong></div>
              <div><span>Total budget</span><strong>{money(data.summary.budget)}</strong></div>
              <div><span>Generated plans</span><strong>{data.summary.plans}</strong></div>
              <div><span>Saved from My Kitchen</span><strong>{money(data.summary.kitchen_saving)}</strong></div>
            </div>
            <h2>Planned cost each week</h2>
            <SpendingChart weeks={data.weeks} />
          </div>
          <div className="spending-split">
            <CostBars title="By category" rows={data.categories} />
            <CostBars title="By supermarket" rows={data.supermarkets} />
          </div>
        </div>
      )}
    </section>
  );
}
