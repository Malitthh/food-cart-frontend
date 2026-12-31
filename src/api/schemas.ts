import { z } from 'zod';

// The contract with the back end. Every answer is read through these, so a changed field fails loudly here.

export const ROLES = ['customer', 'supplier', 'employee', 'admin'] as const;
export const CATEGORIES = ['fruit', 'vegetables', 'berries', 'dairy-eggs', 'rice-grains'] as const;
export const ORDER_STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'] as const;
export const PRODUCT_STATUSES = ['draft', 'approved', 'rejected'] as const;
export const VEHICLE_TYPES = ['bike', 'van', 'lorry'] as const;
export const VEHICLE_STATUSES = ['free', 'on-delivery', 'off-road'] as const;
export const WINDOWS = ['08-11', '11-14', '14-17', '17-20'] as const;
export const SORTS = ['popular', 'name', 'price', '-price'] as const;

const cents = z.int();
const count = z.int().nonnegative();

export const address = z.object({
  name: z.string(),
  phone: z.string(),
  line1: z.string(),
  line2: z.string(),
  city: z.string(),
  postalCode: z.string(),
});

export const user = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  role: z.enum(ROLES),
  phone: z.string(),
  address: address.nullable(),
  active: z.boolean(),
  createdAt: z.iso.datetime(),
});

export const product = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  category: z.enum(CATEGORIES),
  unit: z.string(),
  priceCents: cents,
  stock: count,
  image: z.string(),
  status: z.enum(PRODUCT_STATUSES),
  supplier: z.object({ id: z.string(), name: z.string() }),
  rating: z.object({ average: z.number().nullable(), count }),
});

/** What the owner and staff see on top: customers never get the cost price. */
export const ownProduct = product.extend({
  costCents: cents,
  lowStockAt: count,
  sold: count,
  rejectionReason: z.string().nullable(),
});

export const review = z.object({
  id: z.string(),
  stars: z.int().min(1).max(5),
  text: z.string(),
  author: z.string(),
  at: z.iso.datetime(),
});
export const ownReview = z.object({ allowed: z.boolean(), review: review.nullable() });

export const deliveryTime = z.object({ day: z.iso.date(), window: z.enum(WINDOWS) });
export const deliveryDay = z.object({
  day: z.iso.date(),
  windows: z.array(z.object({ window: z.enum(WINDOWS), left: count, open: z.boolean() })),
});

export const orderLine = z.object({
  productId: z.string(),
  name: z.string(),
  unit: z.string(),
  image: z.string(),
  priceCents: cents,
  quantity: count,
  lineCents: cents,
});

export const order = z.object({
  id: z.string(),
  number: z.string(),
  customer: z.object({ id: z.string(), name: z.string(), email: z.string() }),
  items: z.array(orderLine),
  goodsCents: cents,
  deliveryCents: cents,
  totalCents: cents,
  address,
  delivery: deliveryTime,
  status: z.enum(ORDER_STATUSES),
  vehicle: z.object({ id: z.string(), plate: z.string() }).nullable(),
  history: z.array(
    z.object({
      status: z.enum(ORDER_STATUSES),
      at: z.iso.datetime(),
      by: z.object({ name: z.string(), role: z.enum(ROLES) }),
    }),
  ),
  createdAt: z.iso.datetime(),
});

export const vehicle = z.object({
  id: z.string(),
  plate: z.string(),
  make: z.string(),
  model: z.string(),
  type: z.enum(VEHICLE_TYPES),
  status: z.enum(VEHICLE_STATUSES),
});

export const summary = z.object({
  pending: count,
  processing: count,
  shipped: count,
  lowStock: count,
  waitingForApproval: count,
});

export const salesReport = z.object({
  incomeCents: cents,
  costCents: cents,
  profitCents: cents,
  orders: count,
  averageCents: cents,
  byDay: z.array(z.object({ day: z.iso.date(), incomeCents: cents, orders: count })),
  topProducts: z.array(z.object({ id: z.string(), name: z.string(), quantity: count, incomeCents: cents })),
  byCategory: z.array(z.object({ category: z.enum(CATEGORIES), incomeCents: cents })),
});

export type Role = (typeof ROLES)[number];
export type Category = (typeof CATEGORIES)[number];
export type OrderStatus = (typeof ORDER_STATUSES)[number];
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];
export type VehicleStatus = (typeof VEHICLE_STATUSES)[number];
export type Sort = (typeof SORTS)[number];
export type Address = z.infer<typeof address>;
export type User = z.infer<typeof user>;
export type Product = z.infer<typeof product>;
export type OwnProduct = z.infer<typeof ownProduct>;
export type Review = z.infer<typeof review>;
export type DeliveryTime = z.infer<typeof deliveryTime>;
export type DeliveryDay = z.infer<typeof deliveryDay>;
export type OrderLine = z.infer<typeof orderLine>;
export type Order = z.infer<typeof order>;
export type Vehicle = z.infer<typeof vehicle>;
export type Summary = z.infer<typeof summary>;
export type SalesReport = z.infer<typeof salesReport>;
export type Page<T> = { data: T[]; page: number; pageSize: number; total: number };
