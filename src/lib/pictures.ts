/** The photographs of food in public/pictures. The keys are those of the back end. */
export const PICTURES = [
  'apple',
  'avocado',
  'banana',
  'beef-steak',
  'blueberry',
  'bread',
  'broccoli',
  'brown-rice',
  'butter',
  'capsicum',
  'carrot',
  'cheese',
  'coconut',
  'cucumber',
  'eggplant',
  'eggs',
  'garlic',
  'grapes',
  'kale',
  'kiwi',
  'lemon',
  'mango',
  'milk',
  'mushroom',
  'onion',
  'orange',
  'peach',
  'pear',
  'pineapple',
  'potato',
  'salmon-fillet',
  'strawberry',
  'sweet-corn',
  'sweet-potato',
  'tomato',
  'watermelon',
];

/** The photographs of dishes. Their keys are the ids of the recipes, and they are wider than high. */
export const DISHES: string[] = [];

/** What the back end stores for a product without a photograph. It shows as an icon. */
export const NO_PICTURE = 'basket';

export const hasPicture = (key: string) => PICTURES.includes(key) || DISHES.includes(key);
export const pictureOf = (key: string) => `/pictures/${key}.webp`;

/** "sweet-corn" -> "Sweet corn". */
export const pictureName = (key: string) =>
  key === NO_PICTURE ? 'No picture yet' : key.charAt(0).toUpperCase() + key.slice(1).replaceAll('-', ' ');
