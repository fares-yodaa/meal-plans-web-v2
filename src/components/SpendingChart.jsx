import { useState } from 'react';
import { count, money } from '../format.js';

const STEPS = [1, 2, 2.5, 5, 10];

function weekLabel(week) {
  return new Date(week + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

function axisTicks(highest) {
  const rough = Math.max(highest, 1) / 4;
  const size = 10 ** Math.floor(Math.log10(rough));
  const step = STEPS.find((value) => value * size >= rough) * size;
  const ticks = [0];
  while (ticks[ticks.length - 1] < highest) {
    ticks.push(ticks[ticks.length - 1] + step);
  }
  return ticks;
}

export default function SpendingChart({ weeks }) {
  const [active, setActive] = useState(null);
  const ticks = axisTicks(Math.max(...weeks.flatMap((week) => [week.planned, week.budget])));
  const top = ticks[ticks.length - 1];
  const height = (value) => (value / top) * 100 + '%';

  return (
    <>
      <div className="chart-legend">
        <span><i className="legend-planned" />Planned cost (JOD)</span>
        <span><i className="legend-budget" />Budget (JOD)</span>
      </div>
      <div className="chart" role="group" aria-label="Planned cost and budget for each week">
        {ticks.map((tick) => (
          <div className="chart-tick" key={tick} style={{ bottom: height(tick) }}><span>{tick}</span></div>
        ))}
        <div className="chart-weeks">
          {weeks.map((week, index) => (
            <button
              type="button"
              key={week.week}
              className="chart-week"
              aria-label={'Week of ' + weekLabel(week.week) + ': planned ' + money(week.planned) + ', budget ' + money(week.budget)}
              onPointerEnter={() => setActive(index)}
              onPointerLeave={() => setActive(null)}
              onFocus={() => setActive(index)}
              onBlur={() => setActive(null)}
            >
              <span className="chart-column" style={{ height: height(week.planned) }} />
              {week.budget > 0 && <span className="chart-budget" style={{ bottom: height(week.budget) }} />}
              <span className="chart-label">{weekLabel(week.week)}</span>
              {active === index && (
                <span className={index < weeks.length / 2 ? 'chart-tooltip' : 'chart-tooltip chart-tooltip-left'}>
                  <span>Week of {weekLabel(week.week)}</span>
                  <span><strong>{money(week.planned)}</strong> planned</span>
                  <span><strong>{money(week.budget)}</strong> budget</span>
                  <span>{count(week.plans, 'plan')}</span>
                </span>
              )}
            </button>
          ))}
        </div>
      </div>
      <details className="chart-table">
        <summary>Show as a table</summary>
        <table>
          <thead><tr><th>Week of</th><th>Plans</th><th>Planned</th><th>Budget</th></tr></thead>
          <tbody>
            {weeks.map((week) => (
              <tr key={week.week}><td>{weekLabel(week.week)}</td><td>{week.plans}</td><td>{money(week.planned)}</td><td>{money(week.budget)}</td></tr>
            ))}
          </tbody>
        </table>
      </details>
    </>
  );
}
