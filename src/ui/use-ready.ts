'use client';

import { useSyncExternalStore } from 'react';

const never = () => () => {};

/** False on the server and until the scripts of the page run, then true. */
export const useReady = () =>
  useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
