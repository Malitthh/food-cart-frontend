import type {
  Meal,
  MenuBasket,
  Nutrition,
  Order,
  OrderLine,
  OwnPhoto,
  OwnProduct,
  Product,
  Quote,
  Stop,
  Way,
} from '@/api/schemas';

// Valid data with one line of code. A test names only the values it is about.

const BRISBANE = { id: 'w1', name: 'Brisbane', town: 'Rocklea' };
const IPSWICH = { id: 'w2', name: 'Ipswich', town: 'Ipswich' };
export const WAREHOUSES = { BRISBANE, IPSWICH };

export const NUTRITION: Nutrition = {
  kj: 1000,
  kcal: 239,
  protein: 5,
  fat: 1,
  saturated: 0.5,
  carbs: 50,
  sugars: 20,
  fibre: 3,
  sodium: 10,
};

export const makeProduct = (change: Partial<Product> = {}): Product => ({
  id: 'p1',
  name: 'Navel Orange',
  description: 'Sweet and easy to peel.',
  category: 'fruit',
  unit: '1 kg',
  priceCents: 450,
  bulk: null,
  stock: 40,
  here: 20,
  image: 'orange',
  status: 'approved',
  farm: { id: 'f1', name: 'Rangeview Orchard', town: 'Stanthorpe', open: true },
  rating: { average: null, count: 0 },
  food: 'orange',
  packAmount: 1000,
  contains: [],
  nutrition: { ...NUTRITION, per: '100 g' },
  ...change,
});

export const makeOwnProduct = (change: Partial<OwnProduct> = {}): OwnProduct => ({
  ...makeProduct(),
  bulk: null,
  farmCents: 375,
  lowStockAt: 5,
  sold: 0,
  rejectionReason: null,
  ...change,
});

export const makeOwnPhoto = (change: Partial<OwnPhoto> = {}): OwnPhoto => ({
  id: 'a',
  caption: 'The field',
  width: 1600,
  height: 1067,
  status: 'approved',
  rejectionReason: '',
  createdAt: '2027-01-01T01:00:00.000Z',
  ...change,
});

const makeLine = (change: Partial<OrderLine> = {}): Quote['items'][number] => ({
  productId: 'p1',
  name: 'Navel Orange',
  unit: '1 kg',
  image: 'orange',
  farm: { id: 'f1', name: 'Rangeview Orchard' },
  priceCents: 450,
  normalCents: 450,
  bulk: false,
  quantity: 2,
  lineCents: 900,
  offer: null,
  ...change,
});

export const makeWay = (change: Partial<Way> = {}): Way => ({
  kind: 'near',
  warehouse: BRISBANE,
  from: null,
  km: 8,
  transferKm: null,
  deliveryCents: 490,
  transferCents: 0,
  totalCents: 1390,
  days: [{ day: '2027-01-02', windows: [{ window: '14-17', left: 3, open: true }] }],
  ...change,
});

export const makeQuote = (change: Partial<Quote> = {}): Quote => ({
  items: [makeLine()],
  goodsCents: 900,
  plusCents: 0,
  freeFromCents: 8000,
  freeKm: 15,
  warehouse: { ...BRISBANE, km: 8 },
  problem: null,
  missing: [],
  problems: [],
  ways: [makeWay()],
  ...change,
});

export const makeOrder = (change: Partial<Order> = {}): Order => ({
  id: 'o1',
  number: 'PC-1001',
  customer: { id: 'u1', name: 'Emma Clarke', email: 'customer@foodcart.example' },
  business: null,
  reference: '',
  items: [makeLine()],
  warehouse: { ...BRISBANE, lat: -27.5, lng: 153 },
  km: 8,
  from: null,
  readyDay: null,
  arrived: true,
  places: 1,
  goodsCents: 900,
  deliveryCents: 490,
  transferCents: 0,
  plusCents: 0,
  totalCents: 1390,
  address: {
    name: 'Emma Clarke',
    phone: '0491 570 006',
    line1: '24 Example Street',
    line2: '',
    city: 'New Farm',
    postalCode: '4005',
    lat: -27.47,
    lng: 153.05,
  },
  delivery: { day: '2027-01-02', window: '08-11' },
  meals: [],
  status: 'pending',
  onRun: false,
  trip: null,
  history: [],
  createdAt: '2027-01-01T01:00:00.000Z',
  ...change,
});

export const makeStop = (change: Partial<Stop> = {}): Stop => ({
  kind: 'home',
  name: 'Grace Miller',
  phone: '0491 570 156',
  line1: '12 Example Lane',
  line2: '',
  city: 'New Farm',
  postalCode: '4005',
  lat: -27.47,
  lng: 153.05,
  orders: [{ id: 'o1', number: 'FC-7K3F-9QXD', items: [] }],
  cashCents: null,
  doneAt: null,
  ...change,
});

export const makeNeed = (product: Partial<Product>, quantity: number): MenuBasket['items'][number] => ({
  product: makeProduct(product),
  quantity,
  needed: 300,
  left: 0,
  unit: 'g',
});

export const makeMeal = (recipeId: string, change: Partial<Meal> = {}) => ({
  recipeId,
  name: recipeId,
  people: 2,
  portion: 'normal' as const,
  ...change,
});
