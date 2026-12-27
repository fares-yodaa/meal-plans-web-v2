export default function FilterChips({ label, options, value, onChange }) {
  return (
    <div className="filter-chips" role="group" aria-label={label}>
      {options.map(([key, text]) => (
        <button type="button" key={key} className={key === value ? 'chip active' : 'chip'} aria-pressed={key === value} onClick={() => onChange(key)}>{text}</button>
      ))}
    </div>
  );
}
