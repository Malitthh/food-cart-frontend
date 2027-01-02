'use client';

import { Button } from '@/ui/button';

export const PrintButton = () => (
  <Button data-testid="print-recipe" look="line" icon="printer" onClick={() => window.print()}>
    Print the recipe
  </Button>
);
