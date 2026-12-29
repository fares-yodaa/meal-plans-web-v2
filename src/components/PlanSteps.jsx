const steps = ['Budget', 'Questions', 'Your plan'];

export default function PlanSteps({ current }) {
  return (
    <ol className="plan-steps" aria-label="Steps to make a plan">
      {steps.map((name, index) => (
        <li key={name} className={index === current ? 'current' : index < current ? 'done' : undefined} aria-current={index === current ? 'step' : undefined}>
          {index + 1} · {name}
        </li>
      ))}
    </ol>
  );
}
