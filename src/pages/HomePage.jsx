import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

const featuredRecipes = [
  {
    title: 'Mansaf',
    category: 'Main',
    description: 'Rice and lamb served with jameed sauce and almonds.',
    cost: 4.50,
    image: 'https://upload.wikimedia.org/wikipedia/commons/8/86/Mansaf%2C_the_traditional_dish_of_Jordan.jpg'
  },
  {
    title: 'Fattoush Salad',
    category: 'Salad',
    description: 'Fresh vegetables and toasted pita with sumac and lemon dressing.',
    cost: 1.40,
    image: 'https://upload.wikimedia.org/wikipedia/commons/9/93/Fattoush_mixed-salad.jpg'
  },
  {
    title: 'Shakshuka',
    category: 'Breakfast',
    description: 'Eggs poached in a tomato and pepper sauce.',
    cost: 1.30,
    image: 'https://www.themealdb.com/images/media/meals/g373701551450225.jpg'
  }
];

export default function HomePage() {
  const { user, loading } = useAuth();

  if (loading) {
    return <p>Loading...</p>;
  }
  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="home">
      <section className="home-hero">
        <span className="badge">Welcome to EatEase</span>
        <h1>Plan your weekly meals and stay on budget without the guesswork.</h1>
        <div className="actions home-actions">
          <Link to="/register" className="btn btn-primary">Get started</Link>
          <Link to="/login" className="btn btn-secondary">Sign in</Link>
        </div>
      </section>

      <section className="home-section">
        <h2>How it works</h2>
        <div className="home-steps">
          <div className="card home-step">
            <span className="step-number">1</span>
            <div>
              <h3>Answer a few questions</h3>
              <p>Tell us your household, diet, allergies and budget.</p>
            </div>
          </div>
          <div className="card home-step">
            <span className="step-number">2</span>
            <div>
              <h3>Get your meals</h3>
              <p>See a plan made from what your supermarket has in stock.</p>
            </div>
          </div>
          <div className="card home-step">
            <span className="step-number">3</span>
            <div>
              <h3>Shop within budget</h3>
              <p>Take your shopping list with you and track what you spend.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="home-section">
        <h2>Featured recipes</h2>
        <div className="home-recipes">
          {featuredRecipes.map((recipe) => (
            <article className="card home-recipe" key={recipe.title}>
              <img src={recipe.image} alt={recipe.title} />
              <div className="home-recipe-details">
                <div>
                  <span className="badge">{recipe.category}</span>
                </div>
                <h3>{recipe.title}</h3>
                <p>{recipe.description}</p>
                <strong>{recipe.cost.toFixed(2)} JOD per serving</strong>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
