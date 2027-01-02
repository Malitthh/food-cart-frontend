'use client';

import { api } from '@/api/browser';
import { messageOf } from '@/api/client';
import { leave } from '@/features/account/leave';
import { Icon } from '@/ui/icon';
import { useToast } from '@/ui/toast';

export function SignOutButton({ className }: { className?: string }) {
  const toast = useToast();
  const signOut = async () => {
    try {
      await api.signOut();
      await leave();
    } catch (error) {
      toast(messageOf(error), true);
    }
  };
  return (
    <button data-testid="sign-out" type="button" onClick={signOut} className={className}>
      <Icon name="signout" />
      Sign out
    </button>
  );
}
