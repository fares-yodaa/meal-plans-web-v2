import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import { money } from '../format.js';
import { ALLERGENS, CUISINES, DIETS, DIET_HINT, EQUIPMENT, PLAN_LENGTHS, PROTEINS, labelOf } from '../options.js';
import Choices, { PickOne } from '../components/Choices.jsx';
import Dialog from '../components/Dialog.jsx';
import PlanSteps from '../components/PlanSteps.jsx';
import { ErrorMessage, Loading } from '../components/Status.jsx';
import Toggle from '../components/Toggle.jsx';

const mealChoices = [['1', '1 (dinner)'], ['2', '2 (lunch, dinner)'], ['3', '3 (breakfast too)']];
const times = [['30', 'Up to 30 min'], ['45', 'Up to 45 min'], ['60', 'Up to 1 hour'], ['90', 'Up to 1.5 hours'], ['240', 'Any time']];

const startingForm = {
  people: '2',
  days: '7',
  meals_per_day: '2',
  diet: 'none',
  allergies: [],
  disliked: '',
  cuisines: [],
  proteins: [],
  equipment: ['stove', 'oven'],
  max_prep_minutes: '90',
  leftovers: false,
  use_kitchen: false,
  use_ai: true,
  budget: '',
  supermarket_id: '',
  city: '',
  name: ''
};

function fromAnswers(answers) {
  const form = { ...startingForm };
  for (const key of Object.keys(answers)) {
    if (key in form) {
      form[key] = typeof answers[key] === 'number' ? String(answers[key]) : answers[key] ?? '';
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
    supermarket_id: Number(form.supermarket_id) || null,
    city: form.supermarket_id ? null : form.city || null,
    diet: form.diet,
    allergies: form.allergies,
    cuisines: form.cuisines,
    proteins: form.proteins,
    equipment: form.equipment,
    disliked: form.disliked.split(',').map((item) => item.trim()).filter(Boolean),
    leftovers: form.leftovers,
    use_kitchen: form.use_kitchen,
    use_ai: form.use_ai && aiReady
  };
}

function checkStep(step, form) {
  const people = Number(form.people);
  if (step === 1 && (!Number.isInteger(people) || people < 1 || people > 12)) {
    return 'Number of people must be a whole number between 1 and 12.';
  }
  if (step === 0) {
    if (!/^\d+(\.\d{1,2})?$/.test(form.budget.trim()) || Number(form.budget) < 1 || Number(form.budget) > 10000) {
      return 'Budget must be between 1 and 10000 JOD with at most two decimal places.';
    }
  }
  return '';
}

function PeopleField({ value, onChange }) {
  const people = Number(value) || 0;
  return (
    <div className="card question">
      <label htmlFor="people">How many people in your household?</label>
      <div className="stepper">
        <button type="button" aria-label="One person less" disabled={people <= 1} onClick={() => onChange(String(people - 1))}>−</button>
        <input id="people" name="people" type="number" min={1} max={12} value={value} onChange={(event) => onChange(event.target.value)} />
        <button type="button" aria-label="One person more" disabled={people >= 12} onClick={() => onChange(String(people + 1))}>+</button>
      </div>
      <p className="field-hint">Between 1 and 12.</p>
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
  const { user } = useAuth();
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
        const cities = [...new Set(openStores.map((store) => store.city))].sort();
        const city = [saved.city, user.city].find((name) => cities.includes(name)) || '';
        setForm({ ...saved, city, supermarket_id: storeStillOpen ? saved.supermarket_id : '' });
        setSetup({ stores: openStores, cities, ai, kitchenCount: kitchen.items.length });
      })
      .catch((err) => active && setLoadError(err.message));
    return () => {
      active = false;
    };
  }, [user.city]);

  function setValue(name, value) {
    setError('');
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

  function closeLowBudget() {
    setError('');
    setMinimumBudget(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const problem = checkStep(step, form);
    setError(problem);
    setMinimumBudget(null);
    if (problem) {
      return;
    }
    if (step === 0) {
      goTo(1);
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
    <section className={step === 0 ? 'new-plan-page' : 'new-plan-page new-plan-questions'}>
      <PlanSteps current={step} />
      <div className="page-header">
        <div>
          <h1 ref={heading} tabIndex={-1}>{step === 0 ? 'What’s your budget?' : 'Tell us about your household'}</h1>
          <p className="page-description">
            {step === 0 ? 'We’ll keep your meals and shopping list under this amount.' : 'Your answers decide which meals fit you.'}
          </p>
        </div>
        {step === 1 && <span className="badge badge-outline">Budget: {money(form.budget)} for {labelOf(PLAN_LENGTHS, form.days)}</span>}
      </div>

      <form onSubmit={handleSubmit} noValidate>
        {step === 0 && (
          <>
            <div className="field">
              <label htmlFor="budget">Budget amount</label>
              <div className="money-input">
                <span aria-hidden="true">JOD</span>
                <input id="budget" name="budget" inputMode="decimal" placeholder="e.g. 60" value={form.budget} onChange={handleChange} />
              </div>
            </div>
            <PickOne name="days" legend="This budget is for..." options={PLAN_LENGTHS} value={form.days} onChange={handleChange} />
            <div className="field">
              <label htmlFor="supermarket_id">Supermarket (optional)</label>
              <select id="supermarket_id" name="supermarket_id" value={form.supermarket_id} onChange={handleChange}>
                <option value="">Any supermarket near me</option>
                {setup.stores.map((store) => (
                  <option key={store.id} value={store.id}>
                    {store.name}, {store.branch === store.city ? store.city : store.branch + ', ' + store.city} ({store.in_stock_count} products in stock)
                  </option>
                ))}
              </select>
              <p className="field-hint">Without one, your list uses the lowest price in stock from several supermarkets.</p>
            </div>
            {!form.supermarket_id && (
              <div className="field">
                <label htmlFor="city">City</label>
                <select id="city" name="city" value={form.city} onChange={handleChange}>
                  <option value="">All cities</option>
                  {setup.cities.map((city) => <option key={city}>{city}</option>)}
                </select>
              </div>
            )}
            <div className="field">
              <label htmlFor="name">Plan name (optional)</label>
              <input id="name" name="name" maxLength={200} placeholder="e.g. Family week" value={form.name} onChange={handleChange} />
            </div>
          </>
        )}

        {step === 1 && (
          <div className="question-grid">
            <PeopleField value={form.people} onChange={(value) => setValue('people', value)} />
            <PickOne card name="meals_per_day" legend="Meals per day to plan?" options={mealChoices} value={form.meals_per_day} onChange={handleChange} />
            <Choices
              card
              legend="Any allergies?"
              options={ALLERGENS}
              selected={form.allergies}
              onChange={(value) => setValue('allergies', value)}
              hint="Recipes with these are left out. Always check the product label too."
            />
            <PickOne card name="diet" legend="Diet type?" hint={DIET_HINT} options={DIETS} value={form.diet} onChange={handleChange} />
            <Choices
              card
              legend="Favourite protein?"
              options={PROTEINS}
              selected={form.proteins}
              onChange={(value) => setValue('proteins', value)}
              hint="We plan these more often. Leave empty if you like everything."
            />
            <Choices
              card
              legend="Kitchen equipment?"
              options={EQUIPMENT}
              selected={form.equipment}
              onChange={(value) => setValue('equipment', value)}
              hint="We only choose recipes you can cook with these. Leave empty to see every recipe."
            />
            <PickOne card name="max_prep_minutes" legend="Cooking time per meal?" options={times} value={form.max_prep_minutes} onChange={handleChange} />
            <Choices
              card
              legend="Favourite cuisines?"
              options={CUISINES}
              selected={form.cuisines}
              onChange={(value) => setValue('cuisines', value)}
              hint="Leave empty if you like everything."
            />
            <div className="card question">
              <label htmlFor="disliked">Foods you do not like?</label>
              <input id="disliked" name="disliked" placeholder="e.g. aubergine, lamb" value={form.disliked} onChange={handleChange} />
              <p className="field-hint">Separate them with commas.</p>
            </div>
            <div className="card question">
              <h2>How should we choose?</h2>
              <Toggle name="use_ai" label="Let AI choose my meals" hint={aiHint(setup.ai)} checked={form.use_ai && aiReady} disabled={!aiReady} onChange={handleChange} />
              <Toggle
                name="use_kitchen"
                label="Use what I have in my kitchen"
                hint={setup.kitchenCount ? 'You will only buy what is missing.' : 'Your kitchen is empty. Add food there first to use this.'}
                checked={form.use_kitchen && setup.kitchenCount > 0}
                disabled={setup.kitchenCount === 0}
                onChange={handleChange}
              />
              <Toggle name="leftovers" label="Plan leftovers" hint="Cook once and eat the same meal the next day." checked={form.leftovers} onChange={handleChange} />
            </div>
          </div>
        )}

        {!minimumBudget && <ErrorMessage>{error}</ErrorMessage>}
        <div className="actions wizard-actions">
          {step === 0
            ? <Link to="/plans" className="btn btn-secondary">Back</Link>
            : <button type="button" className="btn btn-secondary" onClick={() => goTo(0)} disabled={creating}>Back</button>}
          <button type="submit" className="btn btn-primary" disabled={creating}>
            {step === 0 ? 'Next: questions' : creating ? 'Generating...' : 'Generate my meal plan'}
          </button>
        </div>
      </form>

      {minimumBudget && (
        <Dialog title="No plan fits this budget" onClose={closeLowBudget}>
          <p>{error}</p>
          <div className="dialog-tips">
            <strong>Try one of these:</strong>
            <ul>
              <li>Raise your budget to {money(minimumBudget)}</li>
              <li>Plan fewer days or fewer meals each day</li>
              <li>Choose another supermarket, or any supermarket near you</li>
            </ul>
          </div>
          <div className="actions dialog-actions">
            <button type="button" className="btn btn-secondary" onClick={() => goTo(0)}>Back to budget</button>
            <button type="button" className="btn btn-primary" onClick={() => { setValue('budget', minimumBudget.toFixed(2)); closeLowBudget(); }}>
              Set budget to {money(minimumBudget)}
            </button>
          </div>
        </Dialog>
      )}

      {creating && (
        <Dialog title={'Building your plan for ' + labelOf(PLAN_LENGTHS, form.days) + '...'}>
          <span className="spinner" aria-hidden="true" />
          <p role="status">
            {form.use_ai && aiReady ? 'AI is choosing your meals. This can take up to a minute.' : 'This usually takes a few seconds.'}
          </p>
          <ul className="dialog-list">
            <li>Matching recipes to your answers</li>
            <li>Pricing ingredients at {setup.stores.find((store) => String(store.id) === form.supermarket_id)?.name || 'several supermarkets'}</li>
            <li>Keeping the total under {money(form.budget)}</li>
          </ul>
        </Dialog>
      )}
    </section>
  );
}
