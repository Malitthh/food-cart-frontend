'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { messageOf } from '@/api/client';
import { useToast } from './toast';

/** For buttons that change something: one at a time, say how it went, and show the new state. */
export function useAction() {
  const [isBusy, setBusy] = useState(false);
  const router = useRouter();
  const toast = useToast();

  const run = async (work: () => Promise<unknown>, done: string) => {
    if (isBusy) return false;
    setBusy(true);
    try {
      await work();
      toast(done);
      return true;
    } catch (error) {
      toast(messageOf(error), true);
      return false;
    } finally {
      setBusy(false);
      // Also after a refusal: somebody else may have been faster, and then this page is out of date.
      router.refresh();
    }
  };
  return { run, isBusy };
}
