'use client';

import type { ComponentProps } from 'react';
import { Button } from './button';
import { useNames } from './named-form';
import { useReady } from './use-ready';

/**
 * The button of a form that a script sends. Until that script is there, the browser would send the form itself:
 * the page comes back empty, and what the person typed is gone. So the button waits, and Enter does too.
 */
export function SubmitButton(props: Omit<ComponentProps<typeof Button>, 'type' | 'early' | 'data-testid'>) {
  const { id, testId } = useNames('submit');
  return <Button {...props} id={id} data-testid={testId} type="submit" early={!useReady()} />;
}
