# EatEase Web, version 2

React and Vite frontend for EatEase, a meal planning and budget app. Version 2 is built on the version 1 code and has its own black and white design, which follows the [Figma wireframes](https://www.figma.com/design/vZJE0jOBbf1SnwFs6dVNwh/EatEase). It needs the version 2 API.

Product prices and stock are sample data, not real prices from the supermarkets named in the app.

## Features

- **Shoppers** answer a few questions and get a plan and shopping list within budget. They can swap meals, compare supermarkets, download a PDF, keep a list of food at home, and see their spending. They can also still choose every meal themselves, as in version 1.
- **Supermarkets** manage their products, prices and stock, and see what shoppers plan to buy.
- **Admins** manage recipes with ingredients, approve supermarkets and manage users.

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
| Recipe Form | `/recipes/new`, `/recipes/:id/edit` | Admin |
| My Plans | `/plans` | Shopper |
| New Plan questions | `/plans/new` | Shopper |
| One Plan | `/plans/:id` | Shopper |
| My Kitchen | `/kitchen` | Shopper |
| Spending | `/spending` | Shopper |
| Inventory | `/products` | Supermarket |
| Add or Edit Product | `/products/new`, `/products/:id/edit` | Supermarket |
| Supermarkets | `/supermarkets` | Admin |
| Users | `/users` | Admin |
