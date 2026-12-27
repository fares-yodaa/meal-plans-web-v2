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
        <div>
          <h1>Cook more.<br />Spend less.</h1>
          <p>Tell EatEase your budget and supermarket. Get a week of meals and one shopping list that fits.</p>
          <div className="actions">
            <Link to="/register" className="btn btn-primary">Start planning</Link>
            <Link to="/register?role=supermarket" className="btn btn-secondary">I'm a supermarket</Link>
          </div>
        </div>
        <img src={featuredRecipes[0].image} alt="A large plate of mansaf" />
      </section>

      <section className="home-section home-band" id="how">
        <h2>How it works</h2>
        <div className="home-steps">
          <div className="card home-step">
            <span className="step-number">1</span>
            <div>
              <h3>Set your budget</h3>
              <p>Pick a supermarket and how much you can spend.</p>
            </div>
          </div>
          <div className="card home-step">
            <span className="step-number">2</span>
            <div>
              <h3>Answer a few questions</h3>
              <p>People, allergies, diet and cooking time.</p>
            </div>
          </div>
          <div className="card home-step">
            <span className="step-number">3</span>
            <div>
              <h3>Get your plan</h3>
              <p>Meals from what is in stock, plus a priced shopping list.</p>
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

      <footer className="home-footer">
        <span>EatEase, version 2</span>
        <span>Prices and stock are sample data.</span>
      </footer>
    </div>
  );
}
