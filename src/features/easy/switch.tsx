'use client';

import { type ReactNode, useTransition } from 'react';
import { Button } from '@/ui/button';
import { setEasy } from './actions';

type Props = { isOn: boolean; className?: string; children?: ReactNode };

/** Turns the large and simple pages on or off. It works as a plain button, wherever it stands. */
export function EasySwitch({ isOn, className, children }: Props) {
  const [isBusy, start] = useTransition();
  return (
    <Button
      data-testid="easy-view-switch"
      look="line"
      icon="larger"
      busy={isBusy}
      className={className}
      onClick={() => start(() => setEasy(!isOn))}
    >
      {children ?? (isOn ? 'Back to the normal view' : 'Turn on Easy view')}
    </Button>
  );
}
