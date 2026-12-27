import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { ALLERGENS, money } from '../format.js';
import Choices from '../components/Choices.jsx';
import { ErrorMessage, Loading } from '../components/Status.jsx';

const steps = ['Household', 'Food', 'Budget and supermarket'];
const cuisines = ['Jordanian', 'Levantine', 'Palestinian', 'Gulf', 'Italian', 'International'];
const diets = [['none', 'No special diet'], ['vegetarian', 'Vegetarian'], ['vegan', 'Vegan'], ['pescatarian', 'Pescatarian (fish, no meat)']];
const mealChoices = [['1', 'Dinner'], ['2', 'Lunch and dinner'], ['3', 'Breakfast, lunch and dinner']];
const times = [['30', 'Up to 30 minutes'], ['45', 'Up to 45 minutes'], ['60', 'Up to 1 hour'], ['90', 'Up to 1 hour 30 minutes'], ['240', 'Any time']];

const startingForm = {
  people: '2',
  days: '7',
  meals_per_day: '2',
  diet: 'none',
  allergies: [],
  disliked: '',
  cuisines: [],
  max_prep_minutes: '90',
  leftovers: false,
  use_kitchen: false,
  use_ai: true,
  budget: '',
  supermarket_id: '',
  name: ''
};

function fromAnswers(answers) {
  const form = { ...startingForm };
  for (const key of Object.keys(answers)) {
    if (key in form) {
      form[key] = typeof answers[key] === 'number' ? String(answers[key]) : answers[key];
    }
  }
  form.disliked = answers.disliked.join(', ');
  if (!times.some(([value]) => value === form.max_prep_minutes)) {
    form.max_prep_minutes = startingForm.max_prep_minutes;
  }
  return form;
}

function toRequest(form, aiReady) {
  return {
    ...(form.name.trim() && { name: form.name.trim() }),
    people: Number(form.people),
    days: Number(form.days),
    meals_per_day: Number(form.meals_per_day),
    max_prep_minutes: Number(form.max_prep_minutes),
    budget: Number(form.budget),
    supermarket_id: Number(form.supermarket_id),
    diet: form.diet,
    allergies: form.allergies,
    cuisines: form.cuisines,
    disliked: form.disliked.split(',').map((item) => item.trim()).filter(Boolean),
    leftovers: form.leftovers,
    use_kitchen: form.use_kitchen,
    use_ai: form.use_ai && aiReady
  };
}

function checkStep(step, form) {
  const people = Number(form.people);
  if (step === 0 && (!Number.isInteger(people) || people < 1 || people > 12)) {
    return 'Number of people must be a whole number between 1 and 12.';
  }
  if (step === 2) {
    if (!/^\d+(\.\d{1,2})?$/.test(form.budget.trim()) || Number(form.budget) < 1 || Number(form.budget) > 10000) {
      return 'Budget must be between 1 and 10000 JOD with at most two decimal places.';
    }
    if (!form.supermarket_id) {
      return 'Please choose a supermarket.';
    }
  }
  return '';
}

function Toggle({ name, label, hint, checked, disabled, onChange }) {
  return (
    <label className="toggle-row">
      <input type="checkbox" name={name} checked={checked} disabled={disabled} onChange={onChange} />
      <span><strong>{label}</strong><span className="field-hint">{hint}</span></span>
    </label>
  );
}

function SelectField({ name, label, value, options, onChange }) {
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <select id={name} name={name} value={value} onChange={onChange}>
        {options.map(([option, text]) => <option key={option} value={option}>{text}</option>)}
      </select>
    </div>
  );
}

function aiHint(ai) {
  if (!ai.available) {
    return 'AI plans are not set up yet, so the EatEase planner will choose your meals.';
  }
  if (ai.remaining === 0) {
    return 'You have used your AI plans for today, so the EatEase planner will choose your meals.';
  }
  return 'AI picks meals that go well together. EatEase then checks allergies, stock and budget. ' + ai.remaining + ' of ' + ai.limit + ' left today.';
}

export default function NewPlanPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState(startingForm);
  const [setup, setSetup] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const [minimumBudget, setMinimumBudget] = useState(null);
  const [creating, setCreating] = useState(false);
  const heading = useRef(null);

  useEffect(() => {
    let active = true;
    Promise.all([api('/api/supermarkets'), api('/api/preferences'), api('/api/ai/status'), api('/api/kitchen')])
      .then(([stores, preferences, ai, kitchen]) => {
        if (!active) {
          return;
        }
        const saved = preferences.answers ? fromAnswers(preferences.answers) : startingForm;
        const openStores = stores.supermarkets.filter((store) => store.in_stock_count > 0);
        const storeStillOpen = openStores.some((store) => String(store.id) === saved.supermarket_id);
        setForm({ ...saved, supermarket_id: storeStillOpen ? saved.supermarket_id : '' });
        setSetup({ stores: openStores, ai, kitchenCount: kitchen.items.length });
      })
      .catch((err) => active && setLoadError(err.message));
    return () => {
      active = false;
    };
  }, []);

  function setValue(name, value) {
    setForm((current) => ({ ...current, [name]: value }));
  }

  function handleChange(event) {
    const { name, type, value, checked } = event.target;
    setValue(name, type === 'checkbox' ? checked : value);
  }

  function goTo(next) {
    setError('');
    setMinimumBudget(null);
    setStep(next);
    heading.current?.focus();
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const problem = checkStep(step, form);
    setError(problem);
    setMinimumBudget(null);
    if (problem) {
      return;
    }
    if (step < steps.length - 1) {
      goTo(step + 1);
      return;
    }

    setCreating(true);
    try {
      const data = await api('/api/plans/generate', { method: 'POST', body: JSON.stringify(toRequest(form, aiReady)) });
      navigate('/plans/' + data.plan.id);
    } catch (err) {
      setError(err.message);
      setMinimumBudget(err.data?.minimum_budget || null);
      setCreating(false);
    }
  }

  if (loadError) {
    return <ErrorMessage>{loadError}</ErrorMessage>;
  }
  if (!setup) {
    return <Loading>Loading the questions...</Loading>;
  }

  const aiReady = setup.ai.available && setup.ai.remaining > 0;

  return (
    <section className="new-plan-page">
      <Link className="back-link detail-back" to="/plans">← Back to My Plans</Link>
      <div className="page-header">
        <div>
          <h1>New Plan</h1>
          <p className="page-description">Answer a few questions and EatEase will choose the meals and write your shopping list.</p>
        </div>
      </div>

      <ol className="wizard-steps">
        {steps.map((name, index) => (
          <li key={name} className={index === step ? 'current' : index < step ? 'done' : ''} aria-current={index === step ? 'step' : undefined}>
            <span className="step-number">{index + 1}</span>
            <span>{name}</span>
          </li>
        ))}
      </ol>

      <form className="card wizard-card" onSubmit={handleSubmit} noValidate>
        <h2 ref={heading} tabIndex={-1}>{steps[step]}</h2>

        {step === 0 && (
          <>
            <div className="form-row">
              <div className="field">
                <label htmlFor="people">Number of people</label>
                <input id="people" name="people" type="number" min={1} max={12} value={form.people} onChange={handleChange} />
              </div>
              <SelectField
                name="days"
                label="How many days?"
                value={form.days}
                options={[1, 2, 3, 4, 5, 6, 7].map((day) => [String(day), day === 1 ? '1 day' : day + ' days'])}
                onChange={handleChange}
              />
            </div>
            <div className="form-row">
              <SelectField name="meals_per_day" label="Which meals?" value={form.meals_per_day} options={mealChoices} onChange={handleChange} />
              <SelectField name="max_prep_minutes" label="Cooking time for each meal" value={form.max_prep_minutes} options={times} onChange={handleChange} />
            </div>
          </>
        )}

        {step === 1 && (
          <>
            <SelectField name="diet" label="Diet" value={form.diet} options={diets} onChange={handleChange} />
            <Choices
              legend="Allergies"
              options={ALLERGENS}
              selected={form.allergies}
              onChange={(value) => setValue('allergies', value)}
              hint="Recipes with these are left out. Always check the product label too."
            />
            <Choices
              legend="Favourite cuisines"
              options={cuisines}
              selected={form.cuisines}
              onChange={(value) => setValue('cuisines', value)}
              hint="Leave empty if you like everything."
            />
            <div className="field">
              <label htmlFor="disliked">Foods you do not like</label>
              <input id="disliked" name="disliked" placeholder="e.g. aubergine, lamb" value={form.disliked} onChange={handleChange} />
              <p className="field-hint">Separate them with commas.</p>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <div className="form-row">
              <div className="field">
                <label htmlFor="budget">Budget (JOD)</label>
                <input id="budget" name="budget" inputMode="decimal" placeholder="60.00" value={form.budget} onChange={handleChange} />
              </div>
              <div className="field">
                <label htmlFor="name">Plan name (optional)</label>
                <input id="name" name="name" maxLength={200} placeholder="e.g. Family week" value={form.name} onChange={handleChange} />
              </div>
            </div>
            <fieldset className="choices field">
              <legend>Supermarket</legend>
              <div className="store-choices">
                {setup.stores.map((store) => (
                  <label className="store-choice" key={store.id}>
                    <input type="radio" name="supermarket_id" value={store.id} checked={form.supermarket_id === String(store.id)} onChange={handleChange} />
                    <span><strong>{store.name}</strong><span className="field-hint">{store.branch === store.city ? store.city : store.branch + ', ' + store.city}. {store.in_stock_count} products in stock</span></span>
                  </label>
                ))}
              </div>
            </fieldset>
            <Toggle name="use_ai" label="Let AI choose my meals" hint={aiHint(setup.ai)} checked={form.use_ai && aiReady} disabled={!aiReady} onChange={handleChange} />
            <Toggle
              name="use_kitchen"
              label="Use what I have in My Kitchen"
              hint={setup.kitchenCount ? 'You will only buy what is missing.' : 'My Kitchen is empty. Add food there first to use this.'}
              checked={form.use_kitchen && setup.kitchenCount > 0}
              disabled={setup.kitchenCount === 0}
              onChange={handleChange}
            />
            <Toggle name="leftovers" label="Plan leftovers" hint="Cook once and eat the same meal the next day to save time." checked={form.leftovers} onChange={handleChange} />
          </>
        )}

        <ErrorMessage>{error}</ErrorMessage>
        {minimumBudget && (
          <button type="button" className="btn btn-secondary field" onClick={() => { setValue('budget', minimumBudget.toFixed(2)); setError(''); setMinimumBudget(null); }}>
            Use {money(minimumBudget)}
          </button>
        )}
        {creating && <p className="muted field" role="status">{form.use_ai && aiReady ? 'AI is choosing your meals. This can take up to a minute.' : 'Choosing your meals...'}</p>}

        <div className="actions wizard-actions">
          {step > 0 && <button type="button" className="btn btn-secondary" onClick={() => goTo(step - 1)} disabled={creating}>Back</button>}
          <button type="submit" className="btn btn-primary" disabled={creating}>
            {step < steps.length - 1 ? 'Next' : creating ? 'Creating...' : 'Create My Plan'}
          </button>
        </div>
      </form>
    </section>
  );
}
