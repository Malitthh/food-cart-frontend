'use client';

import { type ComponentProps, useSyncExternalStore } from 'react';
import { Button } from './button';

const never = () => () => {};

/**
 * The button of a form that a script sends. Until that script is there, the browser would send the form itself:
 * the page comes back empty, and what the person typed is gone. So the button waits, and Enter does too.
 */
export function SubmitButton(props: Omit<ComponentProps<typeof Button>, 'type' | 'early'>) {
  const isReady = useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
  return <Button {...props} type="submit" early={!isReady} />;
}
