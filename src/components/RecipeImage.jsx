import { useState } from 'react';

export default function RecipeImage({ recipe, className, alt = '' }) {
  const [failedImage, setFailedImage] = useState('');

  if (recipe.image_url && failedImage !== recipe.image_url) {
    return <img className={className} src={recipe.image_url} alt={alt} loading="lazy" onError={() => setFailedImage(recipe.image_url)} />;
  }

  return (
    <div className={className + ' recipe-placeholder'} aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 11h18a9 9 0 0 1-6 8.5V21H9v-1.5A9 9 0 0 1 3 11Z" />
        <path d="M9 7.5c-1-1 1-2 0-3.5M14 7.5c-1-1 1-2 0-3.5" />
      </svg>
    </div>
  );
}
