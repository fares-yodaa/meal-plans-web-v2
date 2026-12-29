# EatEase Web, version 2

React and Vite frontend for EatEase, a meal planning and budget app. Version 2 is built on the version 1 code and has its own black and white design, which follows the [Figma wireframes](https://www.figma.com/design/vZJE0jOBbf1SnwFs6dVNwh/EatEase). It needs the version 2 API.

Product prices and stock are sample data, not real prices from the supermarkets named in the app.

## Features

- **Shoppers** answer a few questions and get a plan and shopping list within budget, for a few days, two weeks or a month, from one supermarket or several. They can swap meals, compare supermarkets, share the list, download a PDF, save recipes and preferences, keep a list of food at home, and see their spending. They can also still choose every meal themselves, as in version 1.
- **Supermarkets** manage their store profile, products, photos, prices and stock, add products from a CSV file, suggest recipes, and see what shoppers plan to buy.
- **Admins** manage and approve recipes, approve or reject supermarkets, manage users and settings, and see activity, plans per week and a CSV report.

## Technologies

- React and React Router
- Vite
- Plain CSS with shared variables

## Local Setup

1. Start the version 2 API first. See its README.
2. Install dependencies:
   ```bash
   npm install
   ```
3. If the API is not at `http://localhost:4000`, copy `.env.example` to `.env` and change `VITE_API_URL`.
4. Start the website, then open http://localhost:5173:
   ```bash
   npm run dev
   ```
5. Build for production:
   ```bash
   npm run build
   ```

Shopper demo login: `shopper@mealplan.local` / `Shopper123!`. The admin and supermarket logins are shared with the instructor privately.

## Pages

| Page | Address | Who |
| --- | --- | --- |
| Home, Sign In, Register | `/`, `/login`, `/register` | Everyone |
| Dashboard | `/dashboard` | All roles, with different content |
| Recipes and One Recipe | `/recipes`, `/recipes/:id` | Signed-in users |
| Recipe Form | `/recipes/new`, `/recipes/:id/edit` | Admin. Supermarkets can suggest a new recipe |
| My Plans | `/plans` | Shopper |
| New Plan questions | `/plans/new` | Shopper |
| One Plan | `/plans/:id` | Shopper |
| My Kitchen | `/kitchen` | Shopper |
| Spending | `/spending` | Shopper |
| Inventory | `/products` | Supermarket |
| Add or Edit Product | `/products/new`, `/products/:id/edit` | Supermarket |
| Supermarkets | `/supermarkets` | Admin |
| Users | `/users` | Admin |
| Profile | `/profile` | All roles |
| Store Profile | `/store-profile` | Supermarket |
| Settings | `/settings` | Admin |
| Shared Shopping List | `/shared/:token` | Anyone with the link |

## API Endpoints Used

Every request goes through `src/api.js`, which adds the sign-in token and turns an error status into a readable message. The API README describes each endpoint in more detail.

### Everyone

- `POST /api/auth/register` - Create a shopper or supermarket account
- `POST /api/auth/login` - Sign in
- `GET /api/shared/:token` - Open a shared shopping list
- `GET /api/product-photos/:productId` - Show a product photo

### All signed-in users

- `GET /api/auth/me` - Load the signed-in user
- `PATCH /api/auth/me` - Update account details
- `PUT /api/auth/password` - Change the password
- `GET /api/recipes?search=` - List or search recipes
- `GET /api/recipes/:id` - Open one recipe
- `GET /api/ingredients` - Fill the ingredient lists in the forms

### Shopper

- `GET /api/plans` - List plans
- `POST /api/plans` - Create a plan and choose the meals
- `POST /api/plans/generate` - Generate a plan from the questions
- `GET`, `PUT` and `DELETE /api/plans/:id` - Open, edit or delete a plan
- `POST /api/plans/:id/meals` and `DELETE /api/plans/:id/meals/:mealId` - Add or remove a meal
- `GET /api/plans/:id/meals/:mealId/options` and `PUT /api/plans/:id/meals/:mealId` - See other meals and swap one
- `PATCH /api/plans/:id/items/:itemId` - Tick a shopping list item
- `GET /api/plans/:id/compare` and `PUT /api/plans/:id/supermarket` - Compare supermarkets and move the plan
- `POST /api/plans/:id/regenerate` - Make a new plan with the same answers
- `POST /api/plans/:id/use-kitchen` - Take the used food out of My Kitchen
- `POST` and `DELETE /api/plans/:id/share` - Start or stop sharing the shopping list
- `GET /api/plans/:id/pdf` - Download the plan as a PDF
- `PUT` and `DELETE /api/recipes/:id/save` - Save a recipe or remove it
- `GET /api/kitchen`, `PUT` and `DELETE /api/kitchen/:ingredientId` - My Kitchen
- `GET` and `PUT /api/preferences` - The saved household answers
- `GET /api/spending?weeks=` - Spending summary
- `GET /api/ai/status` - Whether AI plans are available today
- `GET /api/supermarkets` - Supermarkets to choose from
- `DELETE /api/auth/me` - Delete the account

### Supermarket

- `GET` and `PATCH /api/my-store` - The store, its products and its profile
- `POST /api/my-store/products`, `PUT` and `DELETE /api/my-store/products/:id` - Manage products
- `PUT` and `DELETE /api/my-store/products/:id/photo` - Change or remove a product photo
- `GET /api/my-store/products/template.csv` and `POST /api/my-store/products/import` - Add products from a CSV file
- `POST /api/recipes` - Suggest a recipe

### Admin

- `POST /api/recipes`, `PUT` and `DELETE /api/recipes/:id` - Manage recipes
- `PATCH /api/recipes/:id/status` - Approve or reject a recipe
- `GET /api/themealdb/search?q=` - Fill in the recipe form from TheMealDB
- `GET`, `POST /api/supermarkets` and `PATCH /api/supermarkets/:id` - List, add, approve, reject or suspend supermarkets
- `GET /api/users`, `PATCH` and `DELETE /api/users/:id` - Manage users
- `GET /api/admin/summary` and `GET /api/admin/report.csv` - Dashboard and report
- `GET` and `PUT /api/admin/settings` - App settings
