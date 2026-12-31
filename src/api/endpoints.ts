import { z } from 'zod';
import type { Query, Send } from './client';
import type { DeliveryTime, Meal, Portion, Role, WayKind } from './schemas';
import * as shape from './schemas';

/** Opens the `data` envelope that every answer comes in. */
export const one = <T>(schema: z.ZodType<T>) =>
  z.object({ data: schema }).transform((answer) => answer.data as T);
const pageOf = <T>(schema: z.ZodType<T>) =>
  z.object({ data: z.array(schema), page: z.number(), pageSize: z.number(), total: z.number() });

export type BasketItem = { productId: string; quantity: number };
export type Pin = { lat: number; lng: number };
/** A suburb, and the exact point when the customer moved the pin. */
export type Destination = { city: string; postalCode: string; pin?: Pin };
export type WayChoice = { kind: WayKind; warehouseId: string; fromId: string | null };
export type NewOrder = {
  items: BasketItem[];
  address: Destination & { name: string; phone: string; line1: string; line2: string };
  delivery: DeliveryTime;
  way: WayChoice;
  /** The total on the button. When it is not true any more, the back end asks again before it charges. */
  expectedCents: number;
  reference?: string;
  meals?: Meal[];
};
export type MenuToSave = { name: string; recipeIds: string[]; people: number; portion: Portion };
export type StockChange = { warehouseId: string; change: number; reason: string };
type Fields = Record<string, unknown>;

/** Every call the shop can make. Give it a `send` for the server or for the browser. */
export function createApi(send: Send) {
  const read = async <T extends z.ZodType>(schema: T, path: string, query?: Query): Promise<z.infer<T>> =>
    schema.parse(await send('GET', path, { query }));

  return {
    me: () => read(one(shape.user), '/me'),
    signUp: (body: Fields) => send('POST', '/auth/signup', { body }),
    signIn: (body: Fields) => send('POST', '/auth/login', { body }),
    signOut: () => send('POST', '/auth/logout'),
    saveProfile: (body: Fields) => send('PATCH', '/me', { body }),
    savePlus: (active: boolean) => send('PUT', '/me/plus', { body: { active } }),
    changePassword: (body: Fields) => send('POST', '/me/password', { body }),
    closeAccount: (body: Fields) => send('POST', '/me/close', { body }),

    calendar: (query: Query) => read(one(shape.calendar), '/calendar', query),
    products: (query: Query) => read(pageOf(shape.product), '/products', query),
    product: (id: string, query: Query = {}) =>
      read(one(shape.product), `/products/${encodeURIComponent(id)}`, query),
    prices: () => read(one(shape.prices), '/prices'),
    terms: () => read(one(shape.terms), '/terms'),
    places: (q: string) => read(one(z.array(shape.place)), '/places', { q }),
    warehouses: () => read(one(z.array(shape.warehouse)), '/warehouses'),
    nearest: ({ city, postalCode }: Destination) =>
      read(one(shape.nearest), '/warehouses/nearest', { city, postalCode }),
    farms: () => read(one(z.array(shape.farm)), '/farms'),
    farm: (id: string) => read(one(shape.farmPage), `/farms/${encodeURIComponent(id)}`),

    foods: () => read(one(z.array(shape.food)), '/foods'),
    recipes: (query: Query = {}) => read(one(z.array(shape.recipeInList)), '/recipes', query),
    recipe: (id: string, query: Query) =>
      read(one(shape.recipe), `/recipes/${encodeURIComponent(id)}`, query),
    menuBasket: async (meals: Meal[], at: string | null) =>
      one(shape.menuBasket).parse(await send('POST', '/menus/basket', { body: { meals, at } })),
    savedMenus: () => read(one(z.array(shape.savedMenu)), '/me/menus'),
    saveMenu: async (body: MenuToSave) =>
      one(shape.savedMenu).parse(await send('POST', '/me/menus', { body })),
    editMenu: async (id: string, body: MenuToSave) =>
      one(shape.savedMenu).parse(await send('PUT', `/me/menus/${id}`, { body })),
    deleteMenu: (id: string) => send('DELETE', `/me/menus/${id}`),

    reviews: (id: string, query: Query) => read(pageOf(shape.review), `/products/${id}/reviews`, query),
    ownReview: (id: string) => read(one(shape.ownReview), `/products/${id}/my-review`),
    writeReview: (id: string, body: Fields) => send('POST', `/products/${id}/reviews`, { body }),
    favourites: () => read(one(z.array(shape.product)), '/me/favourites'),
    addFavourite: (id: string) => send('POST', `/me/favourites/${id}`),
    removeFavourite: (id: string) => send('DELETE', `/me/favourites/${id}`),

    deliveryDays: (warehouseId: string) =>
      read(one(z.array(shape.deliveryDay)), '/delivery/slots', { warehouseId }),
    quote: async (items: BasketItem[], to?: Destination) =>
      one(shape.quote).parse(await send('POST', '/orders/quote', { body: { items, to } })),
    placeOrder: async (order: NewOrder, key: string) =>
      one(shape.order).parse(
        await send('POST', '/orders', { body: order, headers: { 'Idempotency-Key': key } }),
      ),
    orders: (query: Query) => read(pageOf(shape.order), '/orders', query),
    order: (id: string) => read(one(shape.order), `/orders/${encodeURIComponent(id)}`),
    cancelOrder: (id: string) => send('POST', `/orders/${id}/cancel`),

    business: () => read(one(shape.business.nullable()), '/business'),
    saveBusiness: (body: Fields) => send('PUT', '/business', { body }),

    ownFarm: () => read(one(shape.ownFarm.nullable()), '/farm'),
    saveFarm: (body: Fields) => send('PUT', '/farm', { body }),
    ownPhotos: () => read(one(z.array(shape.ownPhoto)), '/farm/photos'),
    savePhoto: async (id: string, caption: string) =>
      one(shape.ownPhoto).parse(await send('PATCH', `/farm/photos/${id}`, { body: { caption } })),
    orderPhotos: (ids: string[]) => send('PUT', '/farm/photos/order', { body: { ids } }),
    deletePhoto: (id: string) => send('DELETE', `/farm/photos/${id}`),
    ownProducts: (query: Query) => read(pageOf(shape.ownProduct), '/farm/products', query),
    ownProduct: (id: string) => read(one(shape.ownProduct), `/farm/products/${encodeURIComponent(id)}`),
    addProduct: async (body: Fields) =>
      one(shape.ownProduct).parse(await send('POST', '/farm/products', { body })),
    changeProduct: (id: string, body: Fields) => send('PATCH', `/farm/products/${id}`, { body }),
    deleteProduct: (id: string) => send('DELETE', `/farm/products/${id}`),
    acceptOffer: (id: string, body: { version: number; farmCents?: number }) =>
      send('POST', `/farm/products/${id}/accept`, { body }),
    declineOffer: (id: string, body: { version: number; reason: string }) =>
      send('POST', `/farm/products/${id}/decline`, { body }),
    ownStock: (query: Query) => read(pageOf(shape.shelf), '/farm/stock', query),
    ownDeliveries: (query: Query) => read(pageOf(shape.transfer), '/farm/deliveries', query),
    bringGoods: (body: Fields) => send('POST', '/farm/deliveries', { body }),
    cancelDelivery: (id: string) => send('POST', `/farm/deliveries/${id}/cancel`),
    earnings: () => read(one(shape.earnings), '/farm/earnings'),

    driverRuns: (query: Query) => read(pageOf(shape.run), '/driver/runs', query),
    driverRun: (id: string) => read(one(shape.run), `/driver/runs/${encodeURIComponent(id)}`),
    startRun: (id: string) => send('POST', `/driver/runs/${id}/start`),
    finishStop: (id: string, stop: number) => send('POST', `/driver/runs/${id}/stops`, { body: { stop } }),

    summary: (query: Query = {}) => read(one(shape.summary), '/staff/summary', query),
    staffWarehouses: () => read(one(z.array(shape.watchedWarehouse)), '/staff/warehouses'),
    staffStock: (query: Query) => read(pageOf(shape.shelf), '/staff/stock', query),
    transfers: (query: Query) => read(pageOf(shape.transfer), '/staff/transfers', query),
    planTransfer: (body: Fields) => send('POST', '/staff/transfers', { body }),
    sendTransfer: (id: string) => send('POST', `/staff/transfers/${id}/send`),
    receiveTransfer: (id: string, goods: { items: BasketItem[] }) =>
      send('POST', `/staff/transfers/${id}/receive`, { body: goods }),
    cancelTransfer: (id: string) => send('POST', `/staff/transfers/${id}/cancel`),
    staffProducts: (query: Query) => read(pageOf(shape.ownProduct), '/staff/products', query),
    staffProduct: (id: string) => read(one(shape.ownProduct), `/staff/products/${encodeURIComponent(id)}`),
    staffFarms: () => read(one(z.array(shape.placed)), '/staff/farms'),
    offerProduct: async (body: Fields) =>
      one(shape.ownProduct).parse(await send('POST', '/staff/products', { body })),
    changeOffer: (id: string, body: Fields) => send('PATCH', `/staff/products/${id}`, { body }),
    withdrawOffer: (id: string) => send('DELETE', `/staff/products/${id}`),
    dropOfferPhoto: (id: string) => send('DELETE', `/staff/products/${id}/photo`),
    approveProduct: (id: string) => send('POST', `/staff/products/${id}/approve`),
    rejectProduct: (id: string, reason: string) =>
      send('POST', `/staff/products/${id}/reject`, { body: { reason } }),
    staffPhotos: (query: Query) => read(pageOf(shape.staffPhoto), '/staff/photos', query),
    approvePhoto: (id: string) => send('POST', `/staff/photos/${id}/approve`),
    rejectPhoto: (id: string, reason: string) =>
      send('POST', `/staff/photos/${id}/reject`, { body: { reason } }),
    changeStock: (id: string, body: StockChange) => send('POST', `/staff/products/${id}/stock`, { body }),
    staffOrders: (query: Query) => read(pageOf(shape.order), '/staff/orders', query),
    staffOrder: (id: string) => read(one(shape.order), `/staff/orders/${encodeURIComponent(id)}`),
    moveOrder: (id: string, status: 'processing' | 'cancelled') =>
      send('POST', `/staff/orders/${id}/status`, { body: { status } }),
    drivers: () => read(one(z.array(z.object({ id: z.string(), name: z.string() }))), '/staff/drivers'),
    runs: (query: Query) => read(pageOf(shape.run), '/staff/runs', query),
    run: (id: string) => read(one(shape.run), `/staff/runs/${encodeURIComponent(id)}`),
    planRun: async (body: Fields) => one(shape.run).parse(await send('POST', '/staff/runs', { body })),
    deleteRun: (id: string) => send('DELETE', `/staff/runs/${id}`),
    vehicles: (query: Query) => read(pageOf(shape.vehicle), '/staff/vehicles', query),
    addVehicle: (body: Fields) => send('POST', '/staff/vehicles', { body }),
    changeVehicle: (id: string, body: Fields) => send('PATCH', `/staff/vehicles/${id}`, { body }),
    deleteVehicle: (id: string) => send('DELETE', `/staff/vehicles/${id}`),

    users: (query: Query) => read(pageOf(shape.member), '/admin/users', query),
    addUser: (body: Fields) => send('POST', '/admin/users', { body }),
    changeUser: (id: string, body: { role?: Role; active?: boolean }) =>
      send('PATCH', `/admin/users/${id}`, { body }),
    addWarehouse: (body: Fields) => send('POST', '/admin/warehouses', { body }),
    changeWarehouse: (id: string, body: Fields) => send('PATCH', `/admin/warehouses/${id}`, { body }),
    openPayouts: () => read(one(z.array(shape.openPayout)), '/admin/payouts'),
    recordPayout: (farmId: string, expectedCents: number) =>
      send('POST', `/admin/payouts/${farmId}`, { body: { expectedCents } }),
    salesReport: (query: Query) => read(one(shape.salesReport), '/admin/reports/sales', query),
  };
}

export type Api = ReturnType<typeof createApi>;
