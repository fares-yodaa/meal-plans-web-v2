import { useState } from 'react';
import { api } from '../api.js';
import { useLoad } from '../useLoad.js';
import { ALLERGENS, CUISINES, DIETS, DIET_HINT, EQUIPMENT, PLAN_LENGTHS, PROTEINS } from '../options.js';
import Choices, { PickOne } from './Choices.jsx';
import Field from './Field.jsx';
import SaveForm from './SaveForm.jsx';
import { ErrorMessage, Loading } from './Status.jsx';

const savePreferences = (changes) => api('/api/preferences', { method: 'PUT', body: JSON.stringify(changes) });

function HouseholdForm({ answers }) {
  const [people, setPeople] = useState(String(answers.people ?? 2));
  const [diet, setDiet] = useState(answers.diet || 'none');
  const [disliked, setDisliked] = useState((answers.disliked || []).join(', '));
  const [lists, setLists] = useState({
    allergies: answers.allergies || [], proteins: answers.proteins || [], equipment: answers.equipment || [], cuisines: answers.cuisines || []
  });
  const list = (name) => ({ selected: lists[name], onChange: (value) => setLists((current) => ({ ...current, [name]: value })) });

  function handleSave() {
    return savePreferences({ ...lists, people: Number(people), diet, disliked: disliked.split(',').map((item) => item.trim()).filter(Boolean) });
  }

  return (
    <SaveForm onSave={handleSave}>
      <Field id="people" label="People in your household" type="number" min={1} max={12} value={people} onChange={setPeople} />
      <Choices legend="Allergies" options={ALLERGENS} {...list('allergies')} hint="Recipes and products with these are left out. Always check the product label too." />
      <PickOne name="diet" legend="Diet" hint={DIET_HINT} options={DIETS} value={diet} onChange={(event) => setDiet(event.target.value)} />
      <Choices legend="Favourite protein" options={PROTEINS} {...list('proteins')} />
      <Choices legend="Kitchen equipment" options={EQUIPMENT} {...list('equipment')} />
      <Choices legend="Favourite cuisines" options={CUISINES} {...list('cuisines')} />
      <Field id="disliked" label="Ingredients you do not like" placeholder="e.g. eggplant, lamb" hint="Separate them with commas." value={disliked} onChange={setDisliked} />
    </SaveForm>
  );
}

function BudgetForm({ answers, stores }) {
  const [store, setStore] = useState(answers.supermarket_id ? String(answers.supermarket_id) : '');
  const [budget, setBudget] = useState(String(answers.budget ?? ''));
  const [days, setDays] = useState(String(answers.days ?? 7));

  return (
    <SaveForm onSave={() => savePreferences({ supermarket_id: Number(store) || null, budget: Number(budget), days: Number(days) })}>
      <div className="field">
        <label htmlFor="preferred-store">Preferred supermarket</label>
        <select id="preferred-store" value={store} onChange={(event) => setStore(event.target.value)}>
          <option value="">Any supermarket near me</option>
          {stores.map((item) => <option key={item.id} value={item.id}>{item.name}, {item.branch}</option>)}
        </select>
      </div>
      <Field id="default-budget" label="Usual budget (JOD)" inputMode="decimal" placeholder="e.g. 60" value={budget} onChange={setBudget} />
      <PickOne name="default-days" legend="This budget is for..." options={PLAN_LENGTHS} value={days} onChange={(event) => setDays(event.target.value)} />
    </SaveForm>
  );
}

export default function PreferenceForms({ section }) {
  const preferences = useLoad('/api/preferences');
  const stores = useLoad('/api/supermarkets');
  const error = preferences.error || stores.error;

  if (!preferences.data || !stores.data) {
    return error ? <ErrorMessage>{error}</ErrorMessage> : <Loading>Loading your preferences...</Loading>;
  }

  const answers = preferences.data.answers || {};
  return (
    <>
      <h2>{section === 'household' ? 'Household and diet' : 'Supermarket and budget'}</h2>
      <p className="muted">New plans start with these answers. You can still change them for each plan.</p>
      {section === 'household' ? <HouseholdForm answers={answers} /> : <BudgetForm answers={answers} stores={stores.data.supermarkets} />}
    </>
  );
}
