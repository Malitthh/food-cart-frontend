import type { Applicant, ApplicationStatus, DocumentKind, Ride } from '@/api/platform-schemas';
import type { IconName } from '@/ui/icon';

export const PAPER_NAMES: Record<DocumentKind, string> = {
  'food-licence': 'Food business licence',
  'food-safety': 'Food safety accreditation',
  insurance: 'Public liability insurance',
  'store-photo': 'Photo of your store',
  'photo-id': 'Photo ID',
  'licence-front': 'Driver licence, front',
  'licence-back': 'Driver licence, back',
  registration: 'Vehicle registration',
  'vehicle-insurance': 'Vehicle insurance',
};

/** What it is, for somebody who hears the word for the first time. */
export const PAPER_HELP: Record<DocumentKind, string> = {
  'food-licence': 'Your council gives you this, and it is valid for 12 months.',
  'food-safety':
    'From Safe Food Production Queensland, for meat, fish, milk, eggs, and some fruit and leaves.',
  insurance: 'The page with your name, the amount, and until when it is valid.',
  'store-photo': 'The front of your store, so drivers find the right door.',
  'photo-id': 'A passport, a driver licence or a proof of age card.',
  'licence-front': 'The side with your photo.',
  'licence-back': 'The side with the conditions.',
  registration: 'The paper for the vehicle you deliver with.',
  'vehicle-insurance': 'The page with the number plate, and until when it is valid.',
};

export const RIDE_NAMES: Record<Ride, string> = {
  foot: 'On foot',
  bicycle: 'Bicycle',
  bike: 'Motorbike',
  van: 'Van or car',
  lorry: 'Truck',
};
export const RIDE_ICONS: Record<Ride, IconName> = {
  foot: 'walk',
  bicycle: 'bicycle',
  bike: 'motorbike',
  van: 'van',
  lorry: 'lorry',
};
export const RIDE_HELP: Record<Ride, string> = {
  foot: 'Small orders, up to 1.5 km from the store. You need no vehicle.',
  bicycle: 'Small orders, up to 5 km from the store.',
  bike: 'Small orders, all around the store.',
  van: 'Large and small orders.',
  lorry: 'Large orders, for restaurants too.',
};

/** What each of them is asked for first. */
export const DETAILS_TITLES: Record<Applicant, string> = {
  restaurant: 'Your restaurant',
  farmer: 'Your farm',
  store: 'Your store',
  driver: 'About you',
};

/** As somebody reads it on their own page. */
export const STATUS_NAMES: Record<ApplicationStatus, string> = {
  draft: 'Not sent yet',
  sent: 'We are reading it',
  returned: 'We need something',
  approved: 'Approved',
};

/** What opens with a yes. */
export const AFTER_YES: Record<Applicant, { title: string; text: string; href: string; link: string }> = {
  restaurant: {
    title: 'Your restaurant can order',
    text: 'You see the prices for restaurants in the whole shop.',
    href: '/products',
    link: 'Start an order',
  },
  farmer: {
    title: 'Your farm is open',
    text: 'Add your products and photos. Stores order from you.',
    href: '/farm',
    link: 'Go to my farm',
  },
  store: {
    title: 'Your store is open',
    text: 'Order supply from the farms, and new orders come to you.',
    href: '/store',
    link: 'Go to my store',
  },
  driver: {
    title: 'You can take jobs',
    text: 'We tell you when somebody near you needs a delivery.',
    href: '/drive',
    link: 'See the jobs',
  },
};
