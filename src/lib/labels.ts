import type {
  Category,
  OrderStatus,
  PayeeKind,
  PhotoStatus,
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
  'dairy-eggs': 'Dairy & Eggs',
  fish: 'Fish & Seafood',
  meat: 'Meat & Poultry',
  'grains-flour': 'Grains & Flour',
  spices: 'Spices',
  'honey-nuts': 'Honey & Nuts',
};

/** For the row in the header, where ten of them stand side by side. */
export const CATEGORY_TABS: Record<Category, string> = {
  ...CATEGORY_NAMES,
  fish: 'Fish',
  meat: 'Meat',
  'grains-flour': 'Grains',
};

/** Who gets money from us, one of them and all of them. */
export const PAYEE_NAMES: Record<PayeeKind, { one: string; many: string }> = {
  farm: { one: 'Farm', many: 'Farms' },
  store: { one: 'Store', many: 'Stores' },
  driver: { one: 'Driver', many: 'Drivers' },
};

export const ORDER_NAMES: Record<OrderStatus, string> = {
  pending: 'New',
  processing: 'Packing',
  shipped: 'On the way',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

/** The same states in the words of a customer. */
export const ORDER_NAMES_FOR_CUSTOMERS: Record<OrderStatus, string> = {
  pending: 'Order received',
  processing: 'Being packed',
  shipped: 'On the way',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

/** For the farmer. */
export const PRODUCT_NAMES: Record<ProductStatus, string> = {
  draft: 'Waiting for Freshbee',
  approved: 'In the shop',
  rejected: 'Declined',
  offered: 'Freshbee asks you',
  declined: 'You declined',
};
/** For Freshbee, which sees who said no. */
export const ADMIN_PRODUCT_NAMES: Record<ProductStatus, string> = {
  draft: 'Waiting',
  approved: 'In the shop',
  rejected: 'Declined',
  offered: 'Waiting for the farm',
  declined: 'The farm declined',
};

export const PHOTO_NAMES: Record<PhotoStatus, string> = {
  draft: 'Waiting for Freshbee',
  approved: 'On your page',
  rejected: 'Declined',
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
  store: 'Store',
  driver: 'Driver',
  admin: 'Admin',
};

export const SORT_NAMES: Record<Sort, string> = {
  popular: 'Most popular',
  name: 'Name, A to Z',
  price: 'Price, low to high',
  '-price': 'Price, high to low',
};
