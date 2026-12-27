import { capitalise } from '../format.js';

export default function Choices({ legend, hint, options, selected, onChange }) {
  function toggle(option) {
    onChange(selected.includes(option) ? selected.filter((item) => item !== option) : [...selected, option]);
  }

  return (
    <fieldset className="choices field">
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
