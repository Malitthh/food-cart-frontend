import type { NoticeItem, NoticeKind } from '@/api/platform-schemas';
import type { Role } from '@/api/schemas';
import type { IconName } from '@/ui/icon';

type Words = { icon: IconName; title: string; href: string };
type Item = Pick<NoticeItem, 'kind' | 'about' | 'number'>;

const ofOrder = (role: Role, about: string) =>
  role === 'store' || role === 'admin' ? `/store/orders/${about}` : `/orders/${about}`;
const reviewsOf: Partial<Record<Role, string>> = {
  store: '/store/reviews',
  driver: '/drive/reviews',
  admin: '/admin/reviews',
};

/** One piece of news in words, for the person who reads it, and the page where they can do something about it. */
export function wordsOf({ kind, about, number }: Item, role: Role): Words {
  const isStore = role === 'store';
  const order = number ? `Order ${number}` : 'Your order';
  const orderPage = ofOrder(role, about);
  const WORDS: Record<NoticeKind, Words> = {
    'order-new': { icon: 'receipt', title: `New: ${order}. Please accept it.`, href: orderPage },
    'order-accepted': { icon: 'box', title: `${order} is being packed`, href: orderPage },
    'order-taken': {
      icon: 'person',
      title: isStore ? `A driver comes for ${order}` : `${order} has a driver`,
      href: orderPage,
    },
    'order-shipped': { icon: 'van', title: `${order} is on its way`, href: orderPage },
    'order-delivered': { icon: 'check', title: `${order} has arrived. How was it?`, href: orderPage },
    'order-cancelled': { icon: 'close', title: `${order} was cancelled`, href: orderPage },
    'job-open': { icon: 'wheel', title: 'Somebody near you needs a delivery', href: '/drive' },
    'job-given-back': {
      icon: 'warning',
      title: `${order} needs another driver. We have told all others near you.`,
      href: orderPage,
    },
    'run-planned': { icon: 'wheel', title: 'You have a new run', href: `/drive/${about}` },
    'run-removed': { icon: 'close', title: 'A run was taken off your list', href: '/drive' },
    'rating-new': { icon: 'star', title: 'You have a new review', href: reviewsOf[role] ?? '/' },
    'rating-low': { icon: 'star', title: 'A customer was not happy', href: '/admin/reviews?low=true' },
    'goods-asked': { icon: 'box', title: 'A store asks you for more food', href: '/farm/stock' },
    'application-sent': {
      icon: 'paper',
      title: 'A new application to read',
      href: `/admin/applications/${about}`,
    },
    'application-approved': { icon: 'check', title: 'We approved your documents', href: '/join' },
    'application-returned': { icon: 'warning', title: 'We need something from you', href: '/join' },
  };
  return WORDS[kind];
}
