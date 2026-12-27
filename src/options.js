// The choices in the questions, on the profile page and in the forms: [value the API uses, text on the page].
export const ALLERGENS = [
  ['nuts', 'Nuts'], ['dairy', 'Dairy'], ['gluten', 'Gluten'], ['egg', 'Eggs'], ['shellfish', 'Shellfish'], ['soy', 'Soy'], ['sesame', 'Sesame'], ['fish', 'Fish']
];

export const DIETS = [
  ['none', 'No preference'], ['halal', 'Halal'], ['vegetarian', 'Vegetarian'], ['vegan', 'Vegan'], ['pescatarian', 'Fish, no meat'],
  ['healthy', 'Healthy'], ['low-carb', 'Low-carb'], ['high-protein', 'High-protein']
];

export const DIET_HINT = 'For one serving, healthy is up to 700 kcal, low-carb is up to 60 g of carbohydrates and high-protein is at least 25 g of protein. These are estimates.';

export const PROTEINS = [['chicken', 'Chicken'], ['beef', 'Beef'], ['lamb', 'Lamb'], ['fish', 'Fish'], ['eggs', 'Eggs'], ['vegetarian', 'Vegetarian']];

export const EQUIPMENT = [['stove', 'Stove'], ['oven', 'Oven'], ['microwave', 'Microwave'], ['air_fryer', 'Air fryer']];

export const CUISINES = ['Jordanian', 'Levantine', 'Palestinian', 'Gulf', 'Italian', 'International'].map((name) => [name, name]);

export const PLAN_LENGTHS = [
  ['1', '1 day'], ['2', '2 days'], ['3', '3 days'], ['4', '4 days'], ['5', '5 days'], ['6', '6 days'],
  ['7', '1 week'], ['14', '2 weeks'], ['28', '1 month (4 weeks)']
];

export function labelOf(options, value) {
  return options.find(([key]) => key === String(value))?.[1] || value;
}
