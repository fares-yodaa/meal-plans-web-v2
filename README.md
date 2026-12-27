# EatEase Web

React and Vite frontend for EatEase, a meal planning and budget app. Shoppers browse recipes and build meal plans within a set budget in JOD, and admins manage recipes and users.

## Live Demo

- Website: https://meal-plans-web-special-topics.vercel.app
- API: https://meal-plans-api-speical-topics.vercel.app

Shopper demo login:
- Email: `shopper@mealplan.local`
- Password: `Shopper123!`

The admin login is shared with the instructor privately.

## Features

- Public EatEase home page with an introduction, three planning steps and featured recipes
- Dashboard for shoppers and admins after signing in
- Sign in, register, and edit your name from the header
- Protected routes with role-based navigation and controls
- Recipe browsing and search, plus a shared add/edit form for admins with TheMealDB search autofill
- Meal plan creation, editing the name, budget and number of people, deletion, and day-by-day meal tracking with budget validation
- Responsive EatEase design with a green accent colour and the Inter font, using shared CSS variables in plain CSS

## Technologies

- React (JavaScript)
- Vite
- React Router
- Plain CSS

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a `.env` file (optional locally; defaults to `http://localhost:4000`) with:
   - `VITE_API_URL`
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Build for production:
   ```bash
   npm run build
   ```

## Pages

1. **Home** (`/`) — Public page introducing EatEase, showing three steps (set a budget, pick meals, stay within it) and three featured recipes with photos; signed-in users are redirected to the dashboard
2. **Dashboard** (`/dashboard`) — First page after signing in; shoppers see their latest plan with a cost-against-budget bar and their other plans, while admins see user and recipe counts with links to manage them
3. **Sign In** (`/login`) — Sign in with email and password
4. **Register** (`/register`) — Create a new shopper account
5. **Recipes** (`/recipes`) — Browse and search recipes; admins also see add, edit, and delete actions
6. **Recipe Form** (`/recipes/new`, `/recipes/:id/edit`) — Admin form to add or edit a recipe and search TheMealDB to fill fields
7. **My Plans** (`/plans`) — View your meal plans and create a new plan with budget and people count
8. **One Plan** (`/plans/:id`) — View meals by day, track total against budget, add or remove meals, edit the plan name, budget and number of people, or delete the plan
9. **Users** (`/users`) — Admin list of accounts with user deletion
- **Edit Name** — Inline form opened from the top header bar

## API Endpoints Used

- `POST /api/auth/register` — Create a shopper account
- `POST /api/auth/login` — Sign in
- `GET /api/auth/me` — Load the signed-in user
- `PATCH /api/auth/me` — Update the signed-in user's name
- `GET /api/recipes` — List recipes
- `GET /api/recipes?search=` — Search recipes
- `GET /api/recipes/:id` — Load a recipe into the edit form
- `POST /api/recipes` — Create a recipe (admin only)
- `PUT /api/recipes/:id` — Update a recipe (admin only)
- `DELETE /api/recipes/:id` — Delete a recipe (admin only)
- `GET /api/plans` — List the signed-in user's meal plans
- `POST /api/plans` — Create a meal plan
- `GET /api/plans/:id` — Load one meal plan and its meals
- `PUT /api/plans/:id` — Update a meal plan's name, budget and number of people
- `DELETE /api/plans/:id` — Delete a meal plan
- `POST /api/plans/:id/meals` — Add a recipe to a day
- `DELETE /api/plans/:id/meals/:mealId` — Remove a recipe from a plan
- `GET /api/users` — List users (admin only)
- `DELETE /api/users/:id` — Delete a user (admin only)
- `GET /api/themealdb/search?q=` — Search TheMealDB to fill in the recipe form (admin only)
