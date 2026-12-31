import { z } from 'zod';
import type { Query, Send } from './client';
import type { Address, DeliveryTime, OrderStatus, Role } from './schemas';
import * as shape from './schemas';

/** Opens the `data` envelope that every answer comes in. */
const one = <T>(schema: z.ZodType<T>) => z.object({ data: schema }).transform((answer) => answer.data as T);
const pageOf = <T>(schema: z.ZodType<T>) =>
  z.object({ data: z.array(schema), page: z.number(), pageSize: z.number(), total: z.number() });

const quote = z.object({
  items: z.array(shape.orderLine),
  goodsCents: z.int(),
  deliveryCents: z.int(),
  totalCents: z.int(),
  problems: z.array(
    z.object({
      productId: z.string(),
      name: z.string(),
      code: z.enum(['OUT_OF_STOCK', 'NOT_FOR_SALE']),
      available: z.int(),
    }),
  ),
});
export type Quote = z.infer<typeof quote>;

export type BasketItem = { productId: string; quantity: number };
export type NewOrder = { items: BasketItem[]; address: Address; delivery: DeliveryTime };
export type StockChange = { change: number; reason: string };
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
    changePassword: (body: Fields) => send('POST', '/me/password', { body }),

    products: (query: Query) => read(pageOf(shape.product), '/products', query),
    product: (id: string) => read(one(shape.product), `/products/${encodeURIComponent(id)}`),

    reviews: (id: string, query: Query) => read(pageOf(shape.review), `/products/${id}/reviews`, query),
    ownReview: (id: string) => read(one(shape.ownReview), `/products/${id}/my-review`),
    writeReview: (id: string, body: Fields) => send('POST', `/products/${id}/reviews`, { body }),
    favourites: () => read(one(z.array(shape.product)), '/me/favourites'),
    addFavourite: (id: string) => send('POST', `/me/favourites/${id}`),
    removeFavourite: (id: string) => send('DELETE', `/me/favourites/${id}`),

    deliveryDays: () => read(one(z.array(shape.deliveryDay)), '/delivery/slots'),
    quote: async (items: BasketItem[]) =>
      one(quote).parse(await send('POST', '/orders/quote', { body: { items } })),
    placeOrder: async (order: NewOrder, key: string) =>
      one(shape.order).parse(
        await send('POST', '/orders', { body: order, headers: { 'Idempotency-Key': key } }),
      ),
    orders: (query: Query) => read(pageOf(shape.order), '/orders', query),
    order: (id: string) => read(one(shape.order), `/orders/${encodeURIComponent(id)}`),
    cancelOrder: (id: string) => send('POST', `/orders/${id}/cancel`),

    ownProducts: (query: Query) => read(pageOf(shape.ownProduct), '/supplier/products', query),
    addProduct: (body: Fields) => send('POST', '/supplier/products', { body }),
    changeProduct: (id: string, body: Fields) => send('PATCH', `/supplier/products/${id}`, { body }),
    deleteProduct: (id: string) => send('DELETE', `/supplier/products/${id}`),
    changeOwnStock: (id: string, body: StockChange) =>
      send('POST', `/supplier/products/${id}/stock`, { body }),

    summary: () => read(one(shape.summary), '/staff/summary'),
    staffProducts: (query: Query) => read(pageOf(shape.ownProduct), '/staff/products', query),
    approveProduct: (id: string) => send('POST', `/staff/products/${id}/approve`),
    rejectProduct: (id: string, reason: string) =>
      send('POST', `/staff/products/${id}/reject`, { body: { reason } }),
    changeStock: (id: string, body: StockChange) => send('POST', `/staff/products/${id}/stock`, { body }),
    staffOrders: (query: Query) => read(pageOf(shape.order), '/staff/orders', query),
    staffOrder: (id: string) => read(one(shape.order), `/staff/orders/${encodeURIComponent(id)}`),
    moveOrder: (id: string, status: OrderStatus, vehicleId?: string) =>
      send('POST', `/staff/orders/${id}/status`, { body: { status, vehicleId } }),
    vehicles: (query: Query) => read(pageOf(shape.vehicle), '/staff/vehicles', query),
    addVehicle: (body: Fields) => send('POST', '/staff/vehicles', { body }),
    changeVehicle: (id: string, body: Fields) => send('PATCH', `/staff/vehicles/${id}`, { body }),
    deleteVehicle: (id: string) => send('DELETE', `/staff/vehicles/${id}`),

    users: (query: Query) => read(pageOf(shape.user), '/admin/users', query),
    addUser: (body: Fields) => send('POST', '/admin/users', { body }),
    changeUser: (id: string, body: { role?: Role; active?: boolean }) =>
      send('PATCH', `/admin/users/${id}`, { body }),
    salesReport: (query: Query) => read(one(shape.salesReport), '/admin/reports/sales', query),
  };
}

export type Api = ReturnType<typeof createApi>;
