import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import { useConfirm } from '../components/Dialog.jsx';
import RecipeCard from '../components/RecipeCard.jsx';
import RecipeTable from '../components/RecipeTable.jsx';

export default function RecipesPage() {
  const { user } = useAuth();
  const isAdmin = user.role === 'admin';
  const [confirm, confirmDialog] = useConfirm();
  const [recipes, setRecipes] = useState([]);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadRecipes() {
      setLoading(true);
      setError('');
      setDeleteError('');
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

    setDeleting(recipe.id);
    setDeleteError('');
    try {
      await api('/api/recipes/' + recipe.id, { method: 'DELETE' });
      setRecipes((current) => current.filter((item) => item.id !== recipe.id));
    } catch (err) {
      setDeleteError(err.message);
      window.scrollTo(0, 0);
    } finally {
      setDeleting(null);
    }
  }

  return (
    <section className="recipes-page">
      {confirmDialog}
      <div className="page-header">
        <div>
          <h1>{isAdmin ? 'Recipes catalogue' : 'Recipes'}</h1>
          <p className="page-description">{isAdmin ? 'Recipes that plans can use. Add your own or start from TheMealDB.' : 'Find meals that fit your taste and your budget.'}</p>
        </div>
        {isAdmin && <Link className="btn btn-primary" to="/recipes/new">+ Add recipe</Link>}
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

      {deleteError && <p className="error error-banner" role="alert">{deleteError}</p>}

      {loading ? (
        <p className="status-message" role="status">Loading recipes...</p>
      ) : error ? (
        <p className="error error-banner" role="alert">{error}</p>
      ) : recipes.length === 0 ? (
        <div className="card empty-state">
          <h2>No recipes found</h2>
          <p className="muted">Try another search to find a meal.</p>
        </div>
      ) : isAdmin ? (
        <RecipeTable recipes={recipes} onDelete={handleDelete} deleting={deleting !== null} />
      ) : (
        <div className="grid recipes-grid">
          {recipes.map((recipe) => (
            <RecipeCard key={recipe.id} recipe={recipe} />
          ))}
        </div>
      )}
    </section>
  );
}
