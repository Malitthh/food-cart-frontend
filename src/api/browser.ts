import { createSend } from './client';
import { createApi } from './endpoints';

/** For client components. Same origin, so the browser adds the session cookie by itself. */
export const api = createApi(createSend('/api/v1'));
