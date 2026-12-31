import type { ReactNode } from 'react';
import { requireRole } from '@/api/server';

export default async function Layout({ children }: { children: ReactNode }) {
  await requireRole(['employee', 'admin']);
  return children;
}
