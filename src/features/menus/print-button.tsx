'use client';

import { Button } from '@/ui/button';

export const PrintButton = () => (
  <Button look="line" icon="printer" onClick={() => window.print()}>
    Print the recipe
  </Button>
);
