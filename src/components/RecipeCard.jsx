import { useState } from 'react';
import { Link } from 'react-router-dom';

export default function RecipeCard({ recipe, isAdmin, onDelete, deleting }) {
  const [failedImage, setFailedImage] = useState('');
  const hasImage = recipe.image_url && failedImage !== recipe.image_url;

  return (
    <article className="card recipe-card">
      {hasImage ? (
        <img
          className="recipe-image"
          src={recipe.image_url}
          alt={recipe.title}
          onError={() => setFailedImage(recipe.image_url)}
        />
      ) : (
        <div className="recipe-image recipe-placeholder">No image</div>
      )}
      <div className="recipe-details">
        <div className="recipe-meta">
          {recipe.category && <span className="badge">{recipe.category}</span>}
          <span className="price-pill">{Number(recipe.cost_per_serving).toFixed(2)} JOD / serving</span>
        </div>
        <h2>{recipe.title}</h2>
        {recipe.description && <p className="recipe-description">{recipe.description}</p>}
        {isAdmin && (
          <div className="actions recipe-actions">
            <Link className="btn btn-secondary" to={'/recipes/' + recipe.id + '/edit'}>Edit</Link>
            <button type="button" className="btn btn-danger-soft" disabled={deleting} onClick={() => onDelete(recipe)}>
              Delete
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
