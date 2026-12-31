import Link from 'next/link';
import type { ReactNode } from 'react';

type Props = {
  title: string;
  /** The list this page belongs to. */
  back?: { href: string; label: string };
  children?: ReactNode;
};

/** The title of a work page with its buttons at the other end of the line. */
export function PageHead({ title, back, children }: Props) {
  return (
    <div className="mb-5">
      {back && (
        <p className="mb-1">
          <Link href={back.href} className="font-semibold text-primary hover:underline">
            {back.label}
          </Link>
        </p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <h1 className="text-title">{title}</h1>
        {children && <div className="flex flex-wrap items-center gap-3">{children}</div>}
      </div>
    </div>
  );
}
