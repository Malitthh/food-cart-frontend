'use client';

import { createContext, type ReactNode, use, useCallback, useEffect, useState } from 'react';
import { cx } from '@/lib/cx';
import { Icon } from './icon';

type Toast = { id: number; text: string; bad?: boolean };

const SHOWN_MS = 6000;
const ToastContext = createContext<(text: string, bad?: boolean) => void>(() => {});

export const useToast = () => use(ToastContext);

/** Short news after an action. The live region is always in the page, or a screen reader would miss the first one. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null);
  const show = useCallback((text: string, bad?: boolean) => setToast({ id: Date.now(), text, bad }), []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), SHOWN_MS);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <ToastContext value={show}>
      {children}
      <div
        role="status"
        className="pointer-events-none fixed inset-x-4 bottom-24 z-50 flex justify-center lg:bottom-8"
      >
        {toast && (
          <p
            key={toast.id}
            data-testid="toast"
            data-kind={toast.bad ? 'bad' : 'good'}
            className={cx(
              'toast flex items-center gap-2.5 rounded-md px-4 py-3 font-medium shadow-floating',
              toast.bad ? 'bg-error text-on-error' : 'bg-inverse text-on-inverse',
            )}
          >
            <Icon name={toast.bad ? 'warning' : 'check'} />
            {toast.text}
          </p>
        )}
      </div>
    </ToastContext>
  );
}
