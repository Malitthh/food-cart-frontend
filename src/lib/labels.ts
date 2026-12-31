import type {
  Category,
  OrderStatus,
  ProductStatus,
  Role,
  Sort,
  TransferStatus,
  VehicleStatus,
} from '@/api/schemas';

// Words for people, in one place. The keys are the back end's values.

export const CATEGORY_NAMES: Record<Category, string> = {
  fruit: 'Fruit',
  vegetables: 'Vegetables',
  berries: 'Berries',
  'dairy-eggs': 'Dairy and eggs',
  fish: 'Fish and seafood',
  meat: 'Meat and poultry',
  'grains-flour': 'Grains and flour',
  spices: 'Spices',
};

/** For the row in the header, where nine of them stand side by side. */
export const CATEGORY_TABS: Record<Category, string> = {
  ...CATEGORY_NAMES,
  fish: 'Fish',
  meat: 'Meat',
  'grains-flour': 'Grains',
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

export const TRANSFER_NAMES: Record<TransferStatus, string> = {
  planned: 'Planned',
  'on-the-way': 'On the way',
  received: 'Received',
  cancelled: 'Cancelled',
};

export const VEHICLE_NAMES: Record<VehicleStatus, string> = {
  free: 'Free',
  'on-delivery': 'On delivery',
  'off-road': 'Off the road',
};

export const ROLE_NAMES: Record<Role, string> = {
  customer: 'Customer',
  restaurant: 'Restaurant',
  farmer: 'Farmer',
  driver: 'Driver',
  employee: 'Office',
  admin: 'Admin',
};

export const SORT_NAMES: Record<Sort, string> = {
  popular: 'Most popular',
  name: 'Name, A to Z',
  price: 'Price, low to high',
  '-price': 'Price, high to low',
};
