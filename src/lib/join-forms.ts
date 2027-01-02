import { z } from 'zod';
import { type Applicant, RIDES, type Ride } from '@/api/platform-schemas';
import { CATEGORIES, type Category } from '@/api/schemas';
import { plainDay } from './dates';
import { abn, longText, name, phone, text, town } from './forms';
import { LENGTHS } from './limits';

// What somebody fills in who wants to work with us. Every role has a form of its own.

const COLD: Category[] = ['meat', 'fish', 'dairy-eggs'];
export const needsCold = (sells: readonly Category[]) => sells.some((one) => COLD.includes(one));
/** Only an engine comes with a number plate. */
export const needsPlate = (ride: Ride) => ride !== 'foot' && ride !== 'bicycle';

const place = { town, postalCode: z.string() };
const line1 = text(LENGTHS.street);
/** One hidden field with all that is ticked, such as "fruit,berries". */
const sells = z
  .string()
  .transform((value) => CATEGORIES.filter((category) => value.split(',').includes(category)))
  .refine((chosen) => chosen.length > 0, 'Choose one or more');

const driver = z
  .object({
    abn,
    phone,
    ...place,
    ride: z.enum(RIDES, 'Choose how you get around'),
    plate: text(LENGTHS.plate).transform((value) => value.toUpperCase()),
    make: text(LENGTHS.make),
    model: text(LENGTHS.model),
  })
  .partial({ plate: true, make: true, model: true })
  .superRefine(({ ride, plate }, context) => {
    if (ride && needsPlate(ride) && plate === undefined)
      context.addIssue({ code: 'custom', path: ['plate'], message: 'Tell us about your vehicle' });
  });

export const JOIN_FORMS = {
  restaurant: z.object({ name, abn, phone, line1, ...place }),
  farmer: z.object({ name, abn, phone, story: longText(LENGTHS.story), sells, ...place }),
  store: z
    .object({
      ...{ name, abn, phone, sells, line1 },
      ...place,
      coldRoom: z.enum(['yes', 'no'], 'Choose one').transform((value) => value === 'yes'),
    })
    .refine(({ sells, coldRoom }) => coldRoom || !needsCold(sells), {
      path: ['coldRoom'],
      message: 'Meat, fish, milk and eggs need a cold room',
    }),
  driver,
} satisfies Record<Applicant, z.ZodType>;

const LONGEST_VALID_DAYS = 15 * 366;
/** A later day is a typing mistake, and the back end says so too. */
export const lastValidDay = (today: string) => plainDay(new Date(`${today}T00:00:00Z`), LONGEST_VALID_DAYS);
