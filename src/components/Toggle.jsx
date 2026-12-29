export default function Toggle({ name, label, hint, checked, disabled, onChange }) {
  return (
    <label className="toggle-row">
      <input type="checkbox" name={name} checked={checked} disabled={disabled} onChange={onChange} />
      <span><strong>{label}</strong><span className="field-hint">{hint}</span></span>
    </label>
  );
}
