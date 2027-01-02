import { z } from 'zod';

/** Opens the `data` envelope that every answer comes in. */
export const one = <T>(schema: z.ZodType<T>) =>
  z.object({ data: schema }).transform((answer) => answer.data as T);
export const pageOf = <T>(schema: z.ZodType<T>) =>
  z.object({ data: z.array(schema), page: z.number(), pageSize: z.number(), total: z.number() });
