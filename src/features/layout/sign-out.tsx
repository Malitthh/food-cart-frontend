'use client';

import { useRouter } from 'next/navigation';
import { api } from '@/api/browser';
import { messageOf } from '@/api/client';
import { Icon } from '@/ui/icon';
import { useToast } from '@/ui/toast';

export function SignOutButton({ className }: { className?: string }) {
  const router = useRouter();
  const toast = useToast();
  const signOut = async () => {
    try {
      await api.signOut();
      router.push('/');
      router.refresh();
    } catch (error) {
      toast(messageOf(error), true);
    }
  };
  return (
    <button type="button" onClick={signOut} className={className}>
      <Icon name="signout" />
      Sign out
    </button>
  );
}
