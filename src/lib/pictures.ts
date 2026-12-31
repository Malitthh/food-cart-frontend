const FRUIT =
  'apple green-apple pear banana pineapple mango watermelon orange lemon peach kiwi coconut avocado';
const BERRIES = 'cherries strawberry blueberries grapes';
const VEGETABLES =
  'tomato eggplant carrot corn broccoli cucumber leafy-green potato onion garlic bell-pepper hot-pepper sweet-potato mushroom';
const PANTRY = 'peanuts egg butter cheese milk rice bread';

/** The picture keys agreed with the back end. Each one is a file in public/pictures. */
export const PICTURES = [FRUIT, BERRIES, VEGETABLES, PANTRY].join(' ').split(' ');

/** What the back end stores for a product without a photograph. It shows as an icon. */
export const NO_PICTURE = 'basket';

export const hasPicture = (key: string) => PICTURES.includes(key);
export const pictureOf = (key: string) => `/pictures/${key}.webp`;

/** "bell-pepper" -> "Bell pepper". */
export const pictureName = (key: string) =>
  key === NO_PICTURE ? 'No picture yet' : key.charAt(0).toUpperCase() + key.slice(1).replaceAll('-', ' ');
