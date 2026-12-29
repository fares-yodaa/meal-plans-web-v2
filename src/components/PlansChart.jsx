import { axisTicks, weekLabel } from '../chart.js';
import { count } from '../format.js';

export default function PlansChart({ weeks }) {
  const ticks = axisTicks(Math.max(4, ...weeks.map((week) => week.plans))).filter(Number.isInteger);
  const top = ticks[ticks.length - 1];
  const height = (value) => (value / top) * 100 + '%';

  return (
    <div className="chart plans-chart" role="group" aria-label="Plans made in each of the last 8 weeks">
      {ticks.map((tick) => (
        <div className="chart-tick" key={tick} style={{ bottom: height(tick) }}><span>{tick}</span></div>
      ))}
      <div className="chart-weeks">
        {weeks.map((week) => (
          <div className="chart-week" key={week.week} role="img" aria-label={'Week of ' + weekLabel(week.week) + ': ' + count(week.plans, 'plan')}>
            <span className="chart-column" style={{ height: height(week.plans) }} />
            {week.plans > 0 && <span className="chart-value" style={{ bottom: height(week.plans) }}>{week.plans}</span>}
            <span className="chart-label">{weekLabel(week.week)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
