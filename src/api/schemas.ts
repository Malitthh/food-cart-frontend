import { z } from 'zod';

// The contract with the back end. Every answer is read through these, so a changed field fails loudly here.

export const ROLES = ['customer', 'restaurant', 'farmer', 'store', 'driver', 'admin'] as const;
export const CATEGORIES = [
  'fruit',
  'vegetables',
  'berries',
  'dairy-eggs',
  'fish',
  'meat',
  'grains-flour',
  'spices',
  'honey-nuts',
] as const;
export const ORDER_STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'] as const;
/** The last two are about food that Freshbee asks a farm for: nobody has answered yet, or the farmer said no. */
export const PHOTO_STATUSES = ['draft', 'approved', 'rejected'] as const;
export const PRODUCT_STATUSES = ['draft', 'approved', 'rejected', 'offered', 'declined'] as const;
export const VEHICLE_TYPES = ['bike', 'van', 'lorry'] as const;
/** A run can also go on foot or by bicycle. Then there is no plate. */
export const RUN_RIDES = ['foot', 'bicycle', ...VEHICLE_TYPES] as const;
export const VEHICLE_STATUSES = ['free', 'on-delivery', 'off-road'] as const;
export const WINDOWS = ['08-11', '11-14', '14-17', '17-20'] as const;
export const MEALS = ['breakfast', 'lunch', 'dinner'] as const;
export const PORTIONS = ['small', 'normal', 'large'] as const;
export const FOOD_UNITS = ['g', 'ml', 'piece'] as const;
export const ALLERGENS = [
  'egg',
  'fish',
  'gluten',
  'milk',
  'mollusc',
  'shellfish',
  'soy',
  'tree-nuts',
] as const;
export const WAY_KINDS = ['near', 'next', 'transfer'] as const;
export const TRANSFER_STATUSES = ['planned', 'on-the-way', 'received', 'cancelled'] as const;
export const RUN_STATUSES = ['planned', 'driving', 'done'] as const;
export const PAYEES = ['farm', 'store', 'driver'] as const;
export const SORTS = ['popular', 'name', 'price', '-price'] as const;

const cents = z.int();
const count = z.int().nonnegative();
const named = z.object({ id: z.string(), name: z.string() });
/** A farm or a store as other things name it. */
export const placed = named.extend({ town: z.string() });
const point = { lat: z.number(), lng: z.number() };

/** A suburb or town from the list of the back end. */
export const place = z.object({ name: z.string(), postalCode: z.string(), ...point });

export const address = z.object({
  name: z.string(),
  phone: z.string(),
  line1: z.string(),
  line2: z.string(),
  city: z.string(),
  postalCode: z.string(),
  ...point,
});

export const user = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  role: z.enum(ROLES),
  /** False while an admin still reads the application. Until then the account can only work on that. */
  approved: z.boolean(),
  phone: z.string(),
  address: address.nullable(),
  plus: z.object({ active: z.boolean(), until: z.iso.datetime().nullable() }),
  active: z.boolean(),
  createdAt: z.iso.datetime(),
});

/** For admins: the name of the farm, the store or the restaurant behind the person. */
export const member = user.extend({ partner: z.object({ name: z.string() }).nullable() });

/** What a label says. Null means that nobody knows, which is not the same as 0. */
const nutrient = z.number().nonnegative().nullable();
export const nutrition = z.object({
  kj: nutrient,
  kcal: nutrient,
  protein: nutrient,
  fat: nutrient,
  saturated: nutrient,
  carbs: nutrient,
  sugars: nutrient,
  fibre: nutrient,
  sodium: nutrient,
});
const labelled = {
  /** Null when nobody said which food it is. */
  contains: z.array(z.enum(ALLERGENS)).nullable(),
  nutrition: nutrition.extend({ per: z.string() }).nullable(),
};

const offer = z.object({ from: count, priceCents: cents });

/** `stock` is what all stores have, `here` what the one asked for has. For buyers both stop at 10. */
export const product = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  category: z.enum(CATEGORIES),
  unit: z.string(),
  priceCents: cents,
  bulk: offer.nullable(),
  stock: count,
  here: count.nullable(),
  image: z.string(),
  /** A photo of its own, at /photos/{id}. Without one, `image` names the picture from our list. */
  photoId: z.string().nullable(),
  status: z.enum(PRODUCT_STATUSES),
  /** `open` is false while the page of the farm is not there. Then its name is no link. */
  farm: placed.extend({ open: z.boolean() }),
  rating: z.object({ average: z.number().nullable(), count }),
  /** Which food it is, and how much of it one pack holds. Only then a recipe can use the product. */
  food: z.string().nullable(),
  packAmount: count.nullable(),
  ...labelled,
});

/** What the farmer and staff see on top: customers never see what the farmer gets. */
export const ownProduct = product.extend({
  farmCents: cents,
  bulk: offer.extend({ farmCents: cents }).nullable(),
  lowStockAt: count,
  sold: count,
  rejectionReason: z.string().nullable(),
  /** The photo that waits, or that Freshbee declined. The shop still shows the old one. */
  newPhoto: z
    .object({
      id: z.string(),
      status: z.enum(PHOTO_STATUSES),
      rejectionReason: z.string(),
      createdAt: z.iso.datetime(),
    })
    .nullable(),
  /** Freshbee asked the farm for it. The version belongs to the answer; a farmer does not see who asked. */
  offer: z
    .object({
      by: z.object({ name: z.string() }).nullable(),
      at: z.iso.datetime(),
      version: z.int().positive(),
    })
    .nullable(),
  createdAt: z.iso.datetime(),
});

export const review = z.object({
  id: z.string(),
  stars: z.int().min(1).max(5),
  text: z.string(),
  author: z.string(),
  at: z.iso.datetime(),
});
export const ownReview = z.object({ allowed: z.boolean(), review: review.nullable() });

/** One dish of a menu, for this many people. */
export const meal = z.object({
  recipeId: z.string(),
  people: z.int().positive(),
  portion: z.enum(PORTIONS),
});

export const deliveryTime = z.object({ day: z.iso.date(), window: z.enum(WINDOWS) });
export const deliveryDay = z.object({
  day: z.iso.date(),
  /** `left` stops at 3, which means "3 or more". */
  windows: z.array(z.object({ window: z.enum(WINDOWS), left: count, open: z.boolean() })),
});

export const orderLine = z.object({
  productId: z.string(),
  name: z.string(),
  unit: z.string(),
  image: z.string(),
  /** The photo that the product shows in the shop today, also for an old order. */
  photoId: z.string().nullable(),
  farm: named,
  priceCents: cents,
  normalCents: cents,
  bulk: z.boolean(),
  quantity: count,
  lineCents: cents,
});

export const order = z.object({
  id: z.string(),
  number: z.string(),
  /** A store gets no email: it only has to pack the box. */
  customer: named.extend({ email: z.string().nullable() }),
  business: z.object({ name: z.string(), abn: z.string() }).nullable(),
  reference: z.string(),
  items: z.array(orderLine),
  warehouse: placed.extend(point),
  km: count,
  /** Where goods come from first, when the store did not have them all. */
  from: placed.nullable(),
  readyDay: z.iso.date().nullable(),
  arrived: z.boolean(),
  places: count,
  goodsCents: cents,
  deliveryCents: cents,
  transferCents: cents,
  plusCents: cents,
  totalCents: cents,
  address,
  delivery: deliveryTime,
  meals: z.array(meal.extend({ name: z.string(), meal: z.enum(MEALS) })),
  status: z.enum(ORDER_STATUSES),
  onRun: z.boolean(),
  trip: z.object({ driver: z.string(), plate: z.string(), stopsBefore: count }).nullable(),
  history: z.array(
    z.object({
      status: z.enum(ORDER_STATUSES),
      at: z.iso.datetime(),
      /** Buyers do not learn the names of our staff. */
      by: z.object({ name: z.string().nullable(), role: z.enum(ROLES) }),
    }),
  ),
  createdAt: z.iso.datetime(),
});

/** One way to bring a basket to a home. */
export const way = z.object({
  kind: z.enum(WAY_KINDS),
  warehouse: placed,
  from: placed.nullable(),
  km: count,
  transferKm: count.nullable(),
  deliveryCents: cents,
  transferCents: cents,
  totalCents: cents,
  days: z.array(deliveryDay),
});

/** Food of the same kind that the nearest store has enough of, in place of what it lacks. */
const similar = z.array(
  orderLine.pick({
    ...{ productId: true, name: true, unit: true, image: true, photoId: true },
    ...{ priceCents: true, normalCents: true },
  }),
);

export const quote = z.object({
  items: z.array(orderLine.extend({ offer: offer.nullable() })),
  goodsCents: cents,
  plusCents: cents,
  freeFromCents: cents,
  /** Up to here a store comes to every door. Further away it takes only large orders of restaurants. */
  nearKm: count,
  farFromCents: cents,
  warehouse: placed.extend({ km: count }).nullable(),
  problem: z.enum(['TOO_FAR', 'TOO_SMALL_FOR_FAR']).nullable(),
  /** What the nearest store lacks. */
  missing: z.array(
    z.object({ productId: z.string(), name: z.string(), wanted: count, here: count, similar }),
  ),
  /** What no way can bring. */
  problems: z.array(
    z.object({
      productId: z.string(),
      name: z.string(),
      code: z.enum(['OUT_OF_STOCK', 'NOT_FOR_SALE']),
      available: count,
      similar,
    }),
  ),
  ways: z.array(way),
});

/** What everybody may know about our prices. */
export const prices = z.object({
  startCents: cents,
  nearKm: count,
  kmCents: cents,
  freeFromCents: cents,
  farFromCents: cents,
  farKm: count,
  plus: z.object({ cents, days: count, freeFromCents: cents }),
  transfer: z.object({ startCents: cents, kmCents: cents }),
});
/** What we agree with farms and stores. Only they and admins get it, so no page of the shop may show it. */
export const terms = z.object({
  sharePercent: z.number(),
  bulkSharePercent: z.number(),
  storePercent: z.number(),
  bulkStorePercent: z.number(),
  bonus: z.object({ percent: z.number(), aboveCents: cents }),
});

/** A store that sells through us. `average` is null until three people have rated it. */
export const warehouse = placed.extend({
  postalCode: z.string(),
  ...point,
  rating: z.object({ average: z.number().nullable(), count }),
});
export const nearest = z.object({ warehouse, km: count, delivers: z.boolean() });
/** A store as it sees itself, and as the admin sees it: what lies there and what moves. */
export const watchedWarehouse = warehouse.extend({
  line1: z.string(),
  phone: z.string(),
  active: z.boolean(),
  products: count,
  units: count,
  low: count,
  empty: count,
  orders: count,
  coming: count,
  leaving: count,
});

/** One product in one store. */
export const shelf = z.object({
  product: named.extend({ unit: z.string(), image: z.string(), category: z.enum(CATEGORIES) }),
  warehouse: named,
  quantity: count,
  lowStockAt: count,
  /** When the store asked the farm to bring more. Null again as soon as some has come. */
  askedAt: z.iso.datetime().nullable(),
  coming: count,
});

/** Goods that move to a store, from a farm or from another store. */
export const transfer = z.object({
  id: z.string(),
  number: z.string(),
  from: placed.extend({ kind: z.enum(['farm', 'warehouse']) }),
  to: placed,
  km: count,
  day: z.iso.date(),
  items: z.array(
    z.object({
      productId: z.string(),
      name: z.string(),
      unit: z.string(),
      quantity: count,
      received: count.nullable(),
    }),
  ),
  status: z.enum(TRANSFER_STATUSES),
  order: z.object({ id: z.string(), number: z.string() }).nullable(),
  createdAt: z.iso.datetime(),
});

/** Who gets money for an order: the farm, the store that packed it, and the driver. */
export const payee = named.extend({ kind: z.enum(PAYEES) });

const window = z.enum(WINDOWS);
const dated = { day: z.iso.date() };
const wholeDay = { ...dated, window: z.null() };
export const calendarEntry = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('run'),
    ...dated,
    window,
    id: z.string(),
    number: z.string(),
    status: z.enum(RUN_STATUSES),
    warehouse: placed,
    driver: named,
    plate: z.string(),
    homes: count,
    km: count,
  }),
  z.object({
    kind: z.literal('order'),
    ...dated,
    window,
    id: z.string(),
    number: z.string(),
    status: z.enum(ORDER_STATUSES),
    totalCents: cents,
  }),
  /** For stores and the admin: all orders of one delivery time as numbers, without names. */
  z.object({
    kind: z.literal('orders'),
    ...dated,
    window,
    byStatus: z.record(z.enum(ORDER_STATUSES), count),
    withoutRun: count,
  }),
  z.object({
    kind: z.literal('transfer'),
    ...wholeDay,
    id: z.string(),
    number: z.string(),
    status: z.enum(TRANSFER_STATUSES),
    from: placed.extend({ kind: z.enum(['farm', 'warehouse']) }),
    warehouse: placed,
    products: count,
  }),
  z.object({ kind: z.literal('payout'), ...wholeDay, id: z.string(), payee, cents }),
]);
export const calendar = z.object({
  from: z.iso.date(),
  to: z.iso.date(),
  entries: z.array(calendarEntry),
});

/** The picture itself is at /photos/{id}. The size keeps its place free while it loads. */
export const photo = z.object({
  id: z.string(),
  caption: z.string(),
  width: z.int().positive(),
  height: z.int().positive(),
});
export const ownPhoto = photo.extend({
  status: z.enum(PHOTO_STATUSES),
  rejectionReason: z.string(),
  createdAt: z.iso.datetime(),
});
/** As the admin sees it. A photo of the farm page has no product. */
export const staffPhoto = ownPhoto.extend({
  farm: placed,
  product: named.extend({ status: z.enum(PRODUCT_STATUSES) }).nullable(),
});

const farmFacts = placed.extend({
  headline: z.string(),
  story: z.string(),
  postalCode: z.string(),
  ...point,
  products: count,
});
export const farm = farmFacts.extend({ cover: photo.nullable() });
/** `photos` has only approved ones, the cover first. `favourites` has only what is in the shop. */
export const farmPage = farm.extend({ photos: z.array(photo), favourites: z.array(product) });
export const ownFarm = farmFacts.extend({ favouriteIds: z.array(z.string()) });
export const business = z.object({ name: z.string(), abn: z.string() });

const payout = z.object({
  id: z.string(),
  at: z.iso.datetime(),
  cents,
  bonusCents: cents,
  orders: count,
});
export const earnings = z.object({
  comingCents: cents,
  unpaidCents: cents,
  paidCents: cents,
  sales: z.array(z.object({ orderNumber: z.string(), at: z.iso.datetime(), cents, paid: z.boolean() })),
  payouts: z.array(payout),
});
/** `payCents` is what the admin sends to the bank: what somebody earned, and the bonus of a farm. */
export const openPayout = z.object({
  payee,
  unpaidCents: cents,
  bonusCents: cents,
  payCents: cents,
  orders: count,
});

const stop = z.object({
  kind: z.enum(['warehouse', 'home']),
  // After the run the driver no longer sees who lives where.
  name: z.string().nullable(),
  phone: z.string().nullable(),
  line1: z.string().nullable(),
  line2: z.string().nullable(),
  city: z.string(),
  postalCode: z.string(),
  lat: z.number().nullable(),
  lng: z.number().nullable(),
  orders: z.array(
    z.object({
      id: z.string(),
      number: z.string(),
      items: z.array(z.object({ name: z.string(), unit: z.string(), quantity: count })),
    }),
  ),
  cashCents: cents.nullable().default(null),
  doneAt: z.iso.datetime().nullable(),
});
/** One driver, one vehicle, one delivery time: first the store, then the homes. */
export const run = z.object({
  id: z.string(),
  number: z.string(),
  ...deliveryTime.shape,
  warehouse: placed,
  driver: named,
  vehicle: z.object({ id: z.string(), plate: z.string(), type: z.enum(RUN_RIDES) }),
  status: z.enum(RUN_STATUSES),
  km: count,
  /** What the driver gets for it. */
  payCents: cents,
  stops: z.array(stop),
  createdAt: z.iso.datetime(),
});

export const vehicle = z.object({
  id: z.string(),
  plate: z.string(),
  make: z.string(),
  model: z.string(),
  type: z.enum(VEHICLE_TYPES),
  places: count,
  /** It belongs to a store, or to a driver. */
  warehouse: named.nullable(),
  driver: named.nullable(),
  status: z.enum(VEHICLE_STATUSES),
});

export const summary = z.object({
  pending: count,
  processing: count,
  waitingForGoods: count,
  waitingForRun: count,
  shipped: count,
  driving: count,
  coming: count,
  lowStock: count,
});

/** A food as recipes know it, whoever sells it. */
export const food = z.object({ key: z.string(), name: z.string(), unit: z.enum(FOOD_UNITS), ...labelled });

export const recipeInList = z.object({
  id: z.string(),
  name: z.string(),
  meal: z.enum(MEALS),
  minutes: count,
  image: z.string(),
  summary: z.string(),
  vegetarian: z.boolean(),
  contains: z.array(z.enum(ALLERGENS)),
  /** One person, normal portion. */
  kcal: nutrient,
  /** The food on one plate at our prices. Null when nobody sells one of the foods. */
  costCents: cents.nullable(),
  /** What one plate of something close costs when somebody else cooks, and who says so. */
  eatingOut: z.object({ cents, dish: z.string(), source: z.string(), url: z.url() }),
});
const ingredient = z.object({
  food: z.string(),
  name: z.string(),
  amount: z.number().positive(),
  unit: z.enum(FOOD_UNITS),
  about: z.object({ count: z.number().positive(), name: z.string() }).nullable(),
});
export const recipe = recipeInList.extend({
  people: count,
  portion: z.enum(PORTIONS),
  ingredients: z.array(ingredient),
  atHome: z.array(ingredient),
  steps: z.array(z.string()),
  /** One person, with the chosen portion. */
  nutrition,
});
/** A menu that a customer named and kept. The label of a dish is for one person with the chosen portion. */
export const savedMenu = z.object({
  id: z.string(),
  name: z.string(),
  people: count,
  portion: z.enum(PORTIONS),
  dishes: z.array(recipeInList.pick({ id: true, name: true, meal: true, image: true }).extend({ nutrition })),
});
/** What a menu needs from the shop. */
export const menuBasket = z.object({
  items: z.array(
    z.object({ product, quantity: count, needed: z.number(), left: z.number(), unit: z.enum(FOOD_UNITS) }),
  ),
  missing: z.array(z.object({ food: z.string(), name: z.string() })),
  atHome: z.array(ingredient.omit({ about: true })),
  /** What the packs cost. */
  goodsCents: cents,
  /** The part of it that ends up on the plates. Null when nobody sells one of the foods. */
  costCents: cents.nullable(),
  eatingOutCents: cents,
  savedCents: cents.nullable(),
});

const sold = { goodsCents: cents };
export const salesReport = z.object({
  ...sold,
  deliveryCents: cents,
  transferCents: cents,
  plusCents: cents,
  /** All that buyers paid, and who got it. What is left is ours; a day with many free deliveries can cost us. */
  paidCents: cents,
  farmersCents: cents,
  storesCents: cents,
  driversCents: cents,
  revenueCents: cents,
  bonusCents: cents,
  keptCents: cents,
  orders: count,
  averageCents: cents,
  byDay: z.array(z.object({ day: z.iso.date(), ...sold, revenueCents: cents, orders: count })),
  topProducts: z.array(named.extend({ quantity: count, ...sold })),
  byCategory: z.array(z.object({ category: z.enum(CATEGORIES), ...sold })),
  topFarms: z.array(named.extend(sold)),
  byWarehouse: z.array(named.extend({ ...sold, orders: count })),
  byBuyer: z.object({ homesCents: cents, restaurantsCents: cents }),
});

export type Role = (typeof ROLES)[number];
export type Category = (typeof CATEGORIES)[number];
export type OrderStatus = (typeof ORDER_STATUSES)[number];
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];
export type VehicleStatus = (typeof VEHICLE_STATUSES)[number];
export type WayKind = (typeof WAY_KINDS)[number];
export type TransferStatus = (typeof TRANSFER_STATUSES)[number];
export type RunStatus = (typeof RUN_STATUSES)[number];
export type Sort = (typeof SORTS)[number];
export type Address = z.infer<typeof address>;
export type Place = z.infer<typeof place>;
export type SavedMenu = z.infer<typeof savedMenu>;
export type Placed = z.infer<typeof placed>;
export type Member = z.infer<typeof member>;
export type Way = z.infer<typeof way>;
export type Quote = z.infer<typeof quote>;
export type Prices = z.infer<typeof prices>;
export type Terms = z.infer<typeof terms>;
export type Warehouse = z.infer<typeof warehouse>;
export type WatchedWarehouse = z.infer<typeof watchedWarehouse>;
export type Nearest = z.infer<typeof nearest>;
export type Payee = z.infer<typeof payee>;
export type PayeeKind = Payee['kind'];
export type Earnings = z.infer<typeof earnings>;
export type Similar = z.infer<typeof similar>[number];
export type Shelf = z.infer<typeof shelf>;
export type Transfer = z.infer<typeof transfer>;
export type CalendarEntry = z.infer<typeof calendarEntry>;
export type Farm = z.infer<typeof farm>;
export type OwnFarm = z.infer<typeof ownFarm>;
export type FarmPage = z.infer<typeof farmPage>;
export type Photo = z.infer<typeof photo>;
export type OwnPhoto = z.infer<typeof ownPhoto>;
export type StaffPhoto = z.infer<typeof staffPhoto>;
export type PhotoStatus = (typeof PHOTO_STATUSES)[number];
export type Business = z.infer<typeof business>;
export type Run = z.infer<typeof run>;
export type Stop = Run['stops'][number];
export type User = z.infer<typeof user>;
export type Product = z.infer<typeof product>;
export type OwnProduct = z.infer<typeof ownProduct>;
export type Review = z.infer<typeof review>;
export type DeliveryTime = z.infer<typeof deliveryTime>;
export type DeliveryDay = z.infer<typeof deliveryDay>;
export type OrderLine = z.infer<typeof orderLine>;
export type Order = z.infer<typeof order>;
export type OpenPayout = z.infer<typeof openPayout>;
export type Vehicle = z.infer<typeof vehicle>;
export type Summary = z.infer<typeof summary>;
export type SalesReport = z.infer<typeof salesReport>;
export type Portion = (typeof PORTIONS)[number];
export type MealTime = (typeof MEALS)[number];
export type Allergen = (typeof ALLERGENS)[number];
export type Unit = (typeof FOOD_UNITS)[number];
export type Meal = z.infer<typeof meal>;
export type Nutrition = z.infer<typeof nutrition>;
export type Food = z.infer<typeof food>;
export type RecipeInList = z.infer<typeof recipeInList>;
export type Recipe = z.infer<typeof recipe>;
export type MenuBasket = z.infer<typeof menuBasket>;
export type Page<T> = { data: T[]; page: number; pageSize: number; total: number };
