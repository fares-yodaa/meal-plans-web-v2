export function budgetStatus(total, budget) {
  const percentage = Number(budget) > 0 ? (Number(total) / Number(budget)) * 100 : 0;
  if (percentage > 100) {
    return { percentage, text: 'Over budget', badgeClass: 'badge badge-danger', fillClass: 'budget-fill over-budget' };
  }
  if (percentage >= 90) {
    return { percentage, text: percentage === 100 ? 'Budget reached' : 'Near budget', badgeClass: 'badge badge-warning', fillClass: 'budget-fill near-budget' };
  }
  return { percentage, text: 'Within budget', badgeClass: 'badge', fillClass: 'budget-fill' };
}

export default function BudgetBar({ total, budget, label = 'Budget used', mini = false }) {
  const { percentage, fillClass } = budgetStatus(total, budget);
  const width = Math.min(Math.max(percentage, 0), 100);

  return (
    <div
      className={mini ? 'budget-bar budget-bar-mini' : 'budget-bar'}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(width)}
    >
      <div className={fillClass} style={{ width: width + '%' }} />
    </div>
  );
}
