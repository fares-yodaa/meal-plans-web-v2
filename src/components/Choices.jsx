import { capitalise } from '../format.js';

export function PickOne({ name, legend, hint, options, value, onChange, card = false }) {
  return (
    <fieldset className={card ? 'card question choices' : 'choices field'}>
      <legend>{legend}</legend>
      <div className="choice-list">
        {options.map(([option, text]) => (
          <label className="choice" key={option}>
            <input type="radio" name={name} value={option} checked={value === option} onChange={onChange} />
            <span>{text}</span>
          </label>
        ))}
      </div>
      <p className="field-hint">{hint || 'Pick one.'}</p>
    </fieldset>
  );
}

export default function Choices({ legend, hint, options, selected, onChange, card = false }) {
  function toggle(option) {
    onChange(selected.includes(option) ? selected.filter((item) => item !== option) : [...selected, option]);
  }

  return (
    <fieldset className={card ? 'card question choices' : 'choices field'}>
      <legend>{legend}</legend>
      <div className="choice-list">
        {options.map((option) => (
          <label className="choice" key={option}>
            <input type="checkbox" checked={selected.includes(option)} onChange={() => toggle(option)} />
            <span>{capitalise(option)}</span>
          </label>
        ))}
      </div>
      {hint && <p className="field-hint">{hint}</p>}
    </fieldset>
  );
}
