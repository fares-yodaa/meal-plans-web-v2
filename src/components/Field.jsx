export default function Field({ id, label, hint, value, onChange, multiline = false, ...props }) {
  const Input = multiline ? 'textarea' : 'input';
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <Input id={id} name={id} value={value} onChange={(event) => onChange(event.target.value)} aria-describedby={hint ? id + '-hint' : undefined} {...props} />
      {hint && <p className="field-hint" id={id + '-hint'}>{hint}</p>}
    </div>
  );
}
