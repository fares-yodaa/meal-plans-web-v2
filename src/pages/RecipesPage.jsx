import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import { useConfirm } from '../components/Dialog.jsx';
import FilterChips from '../components/FilterChips.jsx';
import RecipeCard from '../components/RecipeCard.jsx';
import RecipeTable from '../components/RecipeTable.jsx';

const PAGE_SIZE = 12;

const filters = {
  all: { label: 'All', test: () => true },
  breakfast: { label: 'Breakfast', test: (recipe) => recipe.meal_type === 'breakfast' },
  main: { label: 'Lunch and dinner', test: (recipe) => recipe.meal_type === 'main' },
  vegetarian: { label: 'Vegetarian', test: (recipe) => recipe.is_vegetarian },
  nutFree: { label: 'Nut-free', test: (recipe) => recipe.ingredient_count > 0 && !recipe.allergens.includes('nuts') }
};
const saved = { label: 'Saved', test: (recipe) => recipe.is_saved };
const pending = { label: 'Pending', test: (recipe) => recipe.status === 'pending' };
const roleFilters = {
  shopper: { all: filters.all, saved, ...filters },
  supermarket: filters,
  admin: { all: filters.all, pending, ...filters }
};

export default function RecipesPage() {
  const { user } = useAuth();
  const isAdmin = user.role === 'admin';
  const isStore = user.role === 'supermarket';
  const [confirm, confirmDialog] = useConfirm();
  const [recipes, setRecipes] = useState([]);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [busy, setBusy] = useState(false);
  const [filter, setFilter] = useState('all');
  const [shownCount, setShownCount] = useState(PAGE_SIZE);

  useEffect(() => {
    let active = true;

    async function loadRecipes() {
      setLoading(true);
      setError('');
      setActionError('');
      try {
        const path = query ? '/api/recipes?search=' + encodeURIComponent(query) : '/api/recipes';
        const data = await api(path);
        if (active) {
          setRecipes(data.recipes);
        }
      } catch (err) {
        if (active) {
          setError(err.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadRecipes();
    return () => {
      active = false;
    };
  }, [query]);

  function handleSearch(event) {
    event.preventDefault();
    setQuery(search.trim());
  }

  async function handleDelete(recipe) {
    if (!(await confirm({ title: 'Delete this recipe?', text: recipe.title + ' will be removed. This cannot be undone.', action: 'Delete recipe' }))) {
      return;
    }

    setBusy(true);
    setActionError('');
    try {
      await api('/api/recipes/' + recipe.id, { method: 'DELETE' });
      setRecipes((current) => current.filter((item) => item.id !== recipe.id));
    } catch (err) {
      setActionError(err.message);
      window.scrollTo(0, 0);
    } finally {
      setBusy(false);
    }
  }

  async function handleReview(recipe, status) {
    setBusy(true);
    setActionError('');
    try {
      await api('/api/recipes/' + recipe.id + '/status', { method: 'PATCH', body: JSON.stringify({ status }) });
      setRecipes((current) => current.map((item) => (item.id === recipe.id ? { ...item, status } : item)));
    } catch (err) {
      setActionError(err.message);
      window.scrollTo(0, 0);
    } finally {
      setBusy(false);
    }
  }

  const options = roleFilters[user.role];
  const own = isStore ? recipes.filter((recipe) => recipe.submitted_by === user.id) : [];
  const matching = recipes.filter((recipe) => options[filter].test(recipe) && (isAdmin || recipe.status === 'approved'));
  const shown = matching.slice(0, shownCount);

  return (
    <section className="recipes-page">
      {confirmDialog}
      <div className="page-header">
        <div>
          <h1>{isAdmin ? 'Recipes catalogue' : 'Recipes'}</h1>
          <p className="page-description">{isAdmin ? 'Recipes that plans can use. Add your own or start from TheMealDB.' : 'Find meals that fit your taste and your budget.'}</p>
        </div>
        {isAdmin && <Link className="btn btn-primary" to="/recipes/new">+ Add recipe</Link>}
        {isStore && <Link className="btn btn-primary" to="/recipes/new">Suggest a recipe</Link>}
      </div>

      <form className="search-form" onSubmit={handleSearch} role="search">
        <label className="sr-only" htmlFor="recipe-search">Search recipes</label>
        <input
          id="recipe-search"
          type="search"
          placeholder="Search recipes..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <button type="submit" className="btn btn-primary">Search</button>
        {query && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setSearch('');
              setQuery('');
            }}
          >
            Clear
          </button>
        )}
      </form>

      {recipes.length > 0 && (
        <FilterChips
          label="Show recipes"
          value={filter}
          onChange={(value) => { setFilter(value); setShownCount(PAGE_SIZE); }}
          options={Object.entries(options).map(([key, item]) => [key, item.label + (key === 'pending' || key === 'saved' ? ' (' + recipes.filter(item.test).length + ')' : '')])}
        />
      )}
      {own.length > 0 && (
        <section className="own-recipes">
          <h2>Recipes you suggested</h2>
          <RecipeTable recipes={own} />
        </section>
      )}

      {actionError && <p className="error error-banner" role="alert">{actionError}</p>}

      {loading ? (
        <p className="status-message" role="status">Loading recipes...</p>
      ) : error ? (
        <p className="error error-banner" role="alert">{error}</p>
      ) : matching.length === 0 ? (
        <div className="card empty-state">
          <h2>No recipes found</h2>
          <p className="muted">{filter === 'saved' && !query ? 'Open a recipe and choose Save recipe to keep it here.' : 'Try another search or filter.'}</p>
        </div>
      ) : isAdmin ? (
        <RecipeTable recipes={matching} canManage onDelete={handleDelete} onReview={handleReview} busy={busy} />
      ) : (
        <>
          <div className="grid recipes-grid">
            {shown.map((recipe) => (
              <RecipeCard key={recipe.id} recipe={recipe} />
            ))}
          </div>
          <div className="show-more">
            <p className="field-hint">Showing {shown.length} of {matching.length}</p>
            {shown.length < matching.length && <button type="button" className="btn btn-secondary" onClick={() => setShownCount(shownCount + PAGE_SIZE)}>Show more</button>}
          </div>
        </>
      )}
    </section>
  );
}
