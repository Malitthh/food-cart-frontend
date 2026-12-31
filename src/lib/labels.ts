import type { Category, OrderStatus, ProductStatus, Role, Sort, VehicleStatus } from '@/api/schemas';

// Words for people, in one place. The keys are the back end's values.

export const CATEGORY_NAMES: Record<Category, string> = {
  fruit: 'Fruit',
  vegetables: 'Vegetables',
  berries: 'Berries',
  'dairy-eggs': 'Dairy and eggs',
  'rice-grains': 'Rice and grains',
};

export const ORDER_NAMES: Record<OrderStatus, string> = {
  pending: 'Pending',
  processing: 'Processing',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

/** The same states in the words of a customer. */
export const ORDER_NAMES_FOR_CUSTOMERS: Record<OrderStatus, string> = {
  pending: 'Order received',
  processing: 'Being packed',
  shipped: 'On its way',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export const PRODUCT_NAMES: Record<ProductStatus, string> = {
  draft: 'Waiting for approval',
  approved: 'In the shop',
  rejected: 'Rejected',
};

export const VEHICLE_NAMES: Record<VehicleStatus, string> = {
  free: 'Free',
  'on-delivery': 'On delivery',
  'off-road': 'Off the road',
};

export const ROLE_NAMES: Record<Role, string> = {
  customer: 'Customer',
  supplier: 'Supplier',
  employee: 'Employee',
  admin: 'Admin',
};

export const SORT_NAMES: Record<Sort, string> = {
  popular: 'Most popular',
  name: 'Name, A to Z',
  price: 'Price, low to high',
  '-price': 'Price, high to low',
};
