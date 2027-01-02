import { z } from 'zod';
import { CATEGORIES, ROLES, WINDOWS } from './schemas';

// The second half of the contract: how people join, who brings an order, and what everybody is told.

/** They send an application, and an admin reads it before the account can do anything. */
export const APPLICANTS = ['restaurant', 'farmer', 'store', 'driver'] as const;
export const APPLICATION_STATUSES = ['draft', 'sent', 'returned', 'approved'] as const;
/** How a driver comes. On foot and by bicycle there is no number plate. */
export const RIDES = ['foot', 'bicycle', 'bike', 'van', 'lorry'] as const;
export const DOCUMENT_KINDS = [
  'food-licence',
  'food-safety',
  'insurance',
  'store-photo',
  'photo-id',
  'licence-front',
  'licence-back',
  'registration',
  'vehicle-insurance',
] as const;
export const NOTICE_KINDS = [
  'order-new',
  'order-accepted',
  'order-taken',
  'order-shipped',
  'order-delivered',
  'order-cancelled',
  'job-open',
  'job-given-back',
  'run-planned',
  'run-removed',
  'rating-new',
  'rating-low',
  'goods-asked',
  'application-sent',
  'application-approved',
  'application-returned',
] as const;
export const RATED = ['store', 'driver'] as const;
export const TROUBLES = ['not-accepted', 'no-driver'] as const;

const count = z.int().nonnegative();
const moment = z.iso.datetime();
const delivery = { day: z.iso.date(), window: z.enum(WINDOWS) };

/** Every form has other fields. What this one does not ask is null. */
const details = z.object({
  name: z.string().nullable(),
  abn: z.string().nullable(),
  phone: z.string().nullable(),
  line1: z.string().nullable(),
  town: z.string().nullable(),
  postalCode: z.string().nullable(),
  lat: z.number().nullable(),
  lng: z.number().nullable(),
  story: z.string().nullable(),
  sells: z.array(z.enum(CATEGORIES)).nullable(),
  coldRoom: z.boolean().nullable(),
  ride: z.enum(RIDES).nullable(),
  plate: z.string().nullable(),
  make: z.string().nullable(),
  model: z.string().nullable(),
});
const kind = z.enum(DOCUMENT_KINDS);
const paper = z.object({ id: z.string(), kind, expires: z.iso.date().nullable(), addedAt: moment });

/** `wanted` and `problems` are worked out by the back end, so a screen never decides which papers are needed. */
export const application = z.object({
  role: z.enum(APPLICANTS),
  status: z.enum(APPLICATION_STATUSES),
  details: details.nullable(),
  wanted: z.array(z.object({ kind, needed: z.boolean(), expires: z.boolean() })),
  problems: z.partialRecord(kind, z.string()),
  documents: z.array(paper),
  message: z.string(),
  sentAt: moment.nullable(),
});
/** As the admin reads it. The version belongs to the answer, so nobody approves something they did not see. */
export const applicationInside = application.extend({
  id: z.string(),
  version: count,
  person: z.object({ name: z.string(), email: z.string(), active: z.boolean(), approved: z.boolean() }),
  decidedAt: moment.nullable(),
  decidedBy: z.object({ name: z.string() }).nullable(),
});

/** Null until three people have rated, because one voice is no average. */
export const shownRating = z.object({ average: z.number().nullable(), count });

/** What a driver learns before saying yes: how far, how much and when. Not whose door it is. */
export const job = z.object({
  id: z.string(),
  store: z.object({ name: z.string(), town: z.string() }),
  suburb: z.string(),
  toStoreKm: z.number().nonnegative(),
  toDoorKm: z.number().nonnegative(),
  packs: count,
  /** What the driver gets for it. */
  payCents: z.int(),
  ...delivery,
});

export const notices = z.object({
  unread: count,
  items: z.array(
    z.object({
      id: z.string(),
      kind: z.enum(NOTICE_KINDS),
      about: z.string(),
      number: z.string().nullable(),
      at: moment,
      read: z.boolean(),
    }),
  ),
});

/** Somebody who can take a run, with the vehicle that is theirs. Without an engine the plate is empty. */
export const driver = z.object({
  id: z.string(),
  name: z.string(),
  phone: z.string(),
  town: z.string(),
  km: z.number().nullable(),
  ride: z.enum(RIDES),
  rating: shownRating,
  vehicle: z.object({ id: z.string(), plate: z.string(), status: z.string() }),
});

const ownRating = z.object({ stars: z.int().min(1).max(5), text: z.string(), at: moment });
const rated = z.object({ name: z.string(), own: ownRating.nullable() });
/** What a buyer thinks of the store and of the driver of one order. */
export const orderRatings = z.object({ allowed: z.boolean(), store: rated, driver: rated.nullable() });
export const rating = ownRating.extend({
  id: z.string(),
  about: z.enum(RATED),
  name: z.string(),
  /** A driver gets neither the order nor its number, because they lead to a door. */
  orderId: z.string().nullable(),
  number: z.string().nullable(),
});
/** A store or a driver with its stars, for an admin. */
export const ratedPerson = z.object({
  id: z.string(),
  about: z.enum(RATED),
  name: z.string(),
  average: z.number(),
  count,
  /** One and two stars: ever, and in the last 30 days. */
  low: count,
  lowNow: count,
});
export const ratingSummary = z.object({
  average: z.number().nullable(),
  count,
  /** How many gave one star, two stars, up to five. */
  byStars: z.array(count).length(5),
});

/** The first page of an admin. */
export const overview = z.object({
  tasks: z.object({
    applications: count,
    expiring: count,
    products: count,
    photos: count,
    offers: count,
    payouts: count,
    payoutCents: z.int(),
    orders: count,
  }),
  people: z.array(z.object({ role: z.enum(ROLES), approved: count, waiting: count, toRead: count })),
  today: z.object({ orders: count, onTheRoad: count }),
  ratings: z.object({ stores: ratingSummary, drivers: ratingSummary, low: count }),
  troubles: z.array(
    z.object({
      id: z.string(),
      number: z.string(),
      store: z.string(),
      trouble: z.enum(TROUBLES),
      ...delivery,
      createdAt: moment,
    }),
  ),
});

export type Applicant = (typeof APPLICANTS)[number];
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];
export type Ride = (typeof RIDES)[number];
export type DocumentKind = (typeof DOCUMENT_KINDS)[number];
export type NoticeKind = (typeof NOTICE_KINDS)[number];
export type Rated = (typeof RATED)[number];
export type Trouble = (typeof TROUBLES)[number];
export type Application = z.infer<typeof application>;
export type ApplicationDetails = z.infer<typeof details>;
export type ApplicationInside = z.infer<typeof applicationInside>;
export type Job = z.infer<typeof job>;
export type Notices = z.infer<typeof notices>;
export type NoticeItem = Notices['items'][number];
export type Driver = z.infer<typeof driver>;
export type OrderRatings = z.infer<typeof orderRatings>;
export type GivenRating = z.infer<typeof rating>;
export type RatedPerson = z.infer<typeof ratedPerson>;
export type RatingSummary = z.infer<typeof ratingSummary>;
export type Overview = z.infer<typeof overview>;
