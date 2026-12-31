import { z } from 'zod';

const errorBody = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    fields: z.record(z.string(), z.string()).optional(),
    items: z.array(z.object({ productId: z.string(), name: z.string(), available: z.number() })).optional(),
    /** The order that this key bought before. */
    order: z.object({ id: z.string(), number: z.string() }).optional(),
  }),
});

type Details = Omit<z.infer<typeof errorBody>['error'], 'message'>;

/** An answer the back end chose to give. `message` is written for a person and safe to show. */
export class ApiError extends Error {
  /** All that Next.js tells the browser about an error on the server: never the message, only this word. */
  readonly digest: string;

  constructor(
    message: string,
    readonly status: number,
    readonly details: Details,
  ) {
    super(message);
    this.name = 'ApiError';
    this.digest = details.code;
  }
}

const UNREACHABLE = 'The shop cannot be reached right now. Check your connection and try again.';

export type Query = Record<string, string | number | boolean | undefined>;

/** Writes a query string and leaves out what is empty, so addresses stay short. */
export function toQuery(query: Query = {}): string {
  const filled = Object.entries(query).filter(
    ([, value]) => value !== undefined && value !== '' && value !== false,
  );
  const text = new URLSearchParams(filled.map(([key, value]) => [key, String(value)])).toString();
  return text && `?${text}`;
}

type Options = { query?: Query; body?: unknown; headers?: Record<string, string> };
type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

/** Sends one request. The server and the browser each make their own, with another `base` and `extra` headers. */
export type Send = (method: Method, path: string, options?: Options) => Promise<unknown>;

export function createSend(base: string, extra: Record<string, string> = {}): Send {
  return async (method, path, { query, body, headers } = {}) => {
    const response = await fetch(`${base}${path}${toQuery(query)}`, {
      method,
      cache: 'no-store',
      headers: {
        ...(body === undefined ? {} : { 'content-type': 'application/json' }),
        ...extra,
        ...headers,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    }).catch(() => {
      throw new ApiError(UNREACHABLE, 0, { code: 'UNREACHABLE' });
    });
    const answer: unknown = await response.json().catch(() => undefined);
    if (response.ok) return answer;

    const known = errorBody.safeParse(answer);
    if (!known.success) throw new ApiError(UNREACHABLE, response.status, { code: 'UNREACHABLE' });
    const { message, ...details } = known.data.error;
    throw new ApiError(message, response.status, details);
  };
}

/** Text for a person, whatever was thrown. */
export function messageOf(error: unknown): string {
  return error instanceof ApiError ? error.message : 'Something went wrong. Please try again.';
}
