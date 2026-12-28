import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useLoad } from '../useLoad.js';
import { useAuth } from '../AuthContext.jsx';
import { EQUIPMENT } from '../options.js';
import Choices from '../components/Choices.jsx';
import IngredientEditor from '../components/IngredientEditor.jsx';

export default function RecipeFormPage() {
  const { id } = useParams();
  const isAdmin = useAuth().user.role === 'admin';
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: '',
    image_url: '',
    cost_per_serving: '',
    meal_type: 'main',
    cuisine: '',
    prep_minutes: '30',
    servings: '4',
    instructions: ''
  });
  const [ingredients, setIngredients] = useState([]);
  const [equipment, setEquipment] = useState([]);
  const [source, setSource] = useState('manual');
  const catalogue = useLoad('/api/ingredients');
  const [loading, setLoading] = useState(Boolean(id));
  const [loadError, setLoadError] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searched, setSearched] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [failedPreview, setFailedPreview] = useState('');

  useEffect(() => {
    if (!id) {
      return;
    }

    let active = true;

    async function loadRecipe() {
      setLoading(true);
      setLoadError('');
      try {
        const data = await api('/api/recipes/' + id);
        if (active) {
          const recipe = data.recipe;
          setForm({
            title: recipe.title,
            description: recipe.description || '',
            category: recipe.category || '',
            image_url: recipe.image_url || '',
            cost_per_serving: String(recipe.cost_per_serving),
            meal_type: recipe.meal_type,
            cuisine: recipe.cuisine || '',
            prep_minutes: String(recipe.prep_minutes),
            servings: String(recipe.servings),
            instructions: recipe.instructions || ''
          });
          setEquipment(recipe.equipment);
          setIngredients(recipe.ingredients.map((item) => ({ ingredient_id: String(item.ingredient_id), quantity: String(item.quantity) })));
        }
      } catch (err) {
        if (active) {
          setLoadError(err.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadRecipe();
    return () => {
      active = false;
    };
  }, [id]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSearch(event) {
    event.preventDefault();
    setSearchError('');
    setResults([]);
    setSearched(false);

    if (!search.trim()) {
      setSearchError('Please enter a recipe name to search.');
      return;
    }

    setSearching(true);
    try {
      const data = await api('/api/themealdb/search?q=' + encodeURIComponent(search.trim()));
      setResults(data.meals);
      setSearched(true);
    } catch (err) {
      setSearchError(err.message);
    } finally {
      setSearching(false);
    }
  }

  function useRecipe(meal) {
    setForm((current) => ({
      ...current,
      title: meal.title,
      category: meal.category,
      description: meal.description,
      image_url: meal.image_url,
      cuisine: meal.cuisine,
      instructions: meal.instructions
    }));
    setSource('themealdb');
    setError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    const costText = form.cost_per_serving.trim();
    const cost = Number(costText);

    if (!form.title.trim()) {
      setError('Title is required.');
      return;
    }
    if (form.title.trim().length > 200) {
      setError('Title must be 200 characters or fewer.');
      return;
    }
    if (!costText || !Number.isFinite(cost) || cost < 0) {
      setError('Cost per serving must be a number greater than or equal to 0.');
      return;
    }
    if (!/^\d+(\.\d{1,2})?$/.test(costText)) {
      setError('Cost per serving can have at most two decimal places');
      return;
    }
    if (cost > 99999999.99) {
      setError('Cost per serving must be 99999999.99 or less.');
      return;
    }
    if (form.category.trim().length > 100) {
      setError('Category must be 100 characters or fewer.');
      return;
    }
    if (!isAdmin && ingredients.length === 0) {
      setError('Add at least one ingredient, so the recipe can be used in plans.');
      return;
    }
    if (ingredients.some((item) => !item.ingredient_id || !(Number(item.quantity) > 0))) {
      setError('Choose every ingredient and give it an amount above 0, or remove the row.');
      return;
    }

    setSaving(true);
    try {
      await api(id ? '/api/recipes/' + id : '/api/recipes', {
        method: id ? 'PUT' : 'POST',
        body: JSON.stringify({
          title: form.title.trim(),
          description: form.description.trim(),
          category: form.category.trim(),
          image_url: form.image_url.trim(),
          cost_per_serving: cost,
          meal_type: form.meal_type,
          cuisine: form.cuisine.trim(),
          prep_minutes: Number(form.prep_minutes),
          servings: Number(form.servings),
          instructions: form.instructions.trim(),
          equipment,
          source,
          ingredients: ingredients.map((item) => ({ ingredient_id: Number(item.ingredient_id), quantity: Number(item.quantity) }))
        })
      });
      navigate('/recipes');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  const preview = form.image_url.trim();

  return (
    <section className="recipe-form-page">
      <Link className="back-link detail-back" to="/recipes">← Back to recipes</Link>
      <div className="page-header">
        <div>
          <h1>{id ? 'Edit recipe' : isAdmin ? 'Add recipe' : 'Suggest a recipe'}</h1>
          <p className="page-description">
            {id ? 'Update the details, photo and cost of this recipe.' : isAdmin ? 'Add a recipe for shoppers to plan their meals.' : 'An admin checks your recipe before shoppers can see it.'}
          </p>
        </div>
      </div>

      <div className={isAdmin ? 'recipe-layout' : undefined}>
        {isAdmin && <div className="card mealdb-card">
          <h2>Find a recipe on TheMealDB</h2>
          <p className="mealdb-description">Choose a result to fill in the recipe details.</p>
          <form className="search-form mealdb-search" onSubmit={handleSearch} noValidate>
            <input
              type="search"
              aria-label="Search TheMealDB"
              placeholder="Search TheMealDB..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <button type="submit" className="btn btn-primary" disabled={searching || loading || Boolean(loadError)}>
              {searching ? 'Searching...' : 'Search TheMealDB'}
            </button>
          </form>

          {searching && <p className="muted" role="status">Searching TheMealDB...</p>}
          {searchError && <p className="error error-banner" role="alert">{searchError}</p>}
          {searched && results.length === 0 && <p className="muted">No recipes found on TheMealDB.</p>}

          <div className="stack mealdb-results">
            {results.map((meal) => (
              <div className="card mealdb-result" key={meal.id} onClick={() => useRecipe(meal)}>
                {meal.image_url && <img className="mealdb-image" src={meal.image_url} alt="" />}
                <div className="mealdb-info">
                  <strong>{meal.title}</strong>
                  <p>{meal.category}</p>
                </div>
                <button type="button" className="btn btn-secondary" onClick={(event) => {
                  event.stopPropagation();
                  useRecipe(meal);
                }}>
                  Use recipe
                </button>
              </div>
            ))}
          </div>
        </div>}

        <div className="card recipe-form">
          <h2>Recipe details</h2>
          {loading ? (
            <p className="status-message" role="status">Loading recipe...</p>
          ) : loadError ? (
            <p className="error error-banner" role="alert">{loadError}</p>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              <div className="field">
                <label htmlFor="title">Title *</label>
                <input id="title" name="title" placeholder="Recipe title" value={form.title} onChange={handleChange} required />
              </div>
              <div className="field">
                <label htmlFor="description">Description</label>
                <textarea id="description" name="description" rows={3} placeholder="Describe the recipe" value={form.description} onChange={handleChange} />
              </div>
              <div className="form-row recipe-form-row">
                <div className="field">
                  <label htmlFor="category">Category</label>
                  <input id="category" name="category" placeholder="e.g. Main" value={form.category} onChange={handleChange} />
                </div>
                <div className="field">
                  <label htmlFor="cost_per_serving">Cost per serving (JOD) *</label>
                  <input
                    id="cost_per_serving"
                    name="cost_per_serving"
                    type="text"
                    inputMode="decimal"
                    placeholder="0.00"
                    aria-describedby="cost-hint"
                    value={form.cost_per_serving}
                    onChange={handleChange}
                    required
                  />
                  <p id="cost-hint" className="field-hint">Up to two decimal places.</p>
                </div>
              </div>
              <div className="field">
                <label htmlFor="image_url">Image URL</label>
                <input id="image_url" name="image_url" type="url" placeholder="https://example.com/recipe.jpg" value={form.image_url} onChange={handleChange} />
                {preview && (
                  <div className="recipe-preview">
                    {failedPreview === preview ? (
                      <p className="muted">Unable to load this image. Check the image URL.</p>
                    ) : (
                      <>
                        <img src={preview} alt="Recipe preview" onError={() => setFailedPreview(preview)} />
                        <span>Image preview</span>
                      </>
                    )}
                  </div>
                )}
              </div>
              <div className="form-row recipe-form-row">
                <div className="field">
                  <label htmlFor="meal_type">Meal</label>
                  <select id="meal_type" name="meal_type" value={form.meal_type} onChange={handleChange}>
                    <option value="main">Lunch or dinner</option>
                    <option value="breakfast">Breakfast</option>
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="cuisine">Cuisine</label>
                  <input id="cuisine" name="cuisine" placeholder="e.g. Jordanian" maxLength={40} value={form.cuisine} onChange={handleChange} />
                </div>
              </div>
              <div className="form-row recipe-form-row">
                <div className="field">
                  <label htmlFor="prep_minutes">Cooking time (minutes)</label>
                  <input id="prep_minutes" name="prep_minutes" type="number" min={1} value={form.prep_minutes} onChange={handleChange} />
                </div>
                <div className="field">
                  <label htmlFor="servings">Servings</label>
                  <input id="servings" name="servings" type="number" min={1} value={form.servings} onChange={handleChange} />
                </div>
              </div>
              <Choices legend="Can be cooked with" options={EQUIPMENT} selected={equipment} onChange={setEquipment} hint="Tick everything that works on its own. Leave empty when it needs no cooking." />
              <IngredientEditor catalogue={catalogue.data?.ingredients || []} rows={ingredients} onChange={setIngredients} />
              <div className="field">
                <label htmlFor="instructions">How to make it</label>
                <textarea id="instructions" name="instructions" rows={5} placeholder="Write each step on a new line" value={form.instructions} onChange={handleChange} />
              </div>
              {error && <p className="error error-banner" role="alert">{error}</p>}
              <div className="actions recipe-form-actions">
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : isAdmin ? 'Save recipe' : 'Send for approval'}</button>
                <Link className="btn btn-secondary" to="/recipes">Cancel</Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
