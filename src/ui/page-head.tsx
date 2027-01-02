import Link from 'next/link';
import type { ReactNode } from 'react';

type Props = {
  title: string;
  /** The list this page belongs to. */
  back?: { href: string; label: string };
  /** What somebody can do here: a search, or a button. It stands at the other end of the line. */
  children?: ReactNode;
};

/** The title of a work page. */
export function PageHead({ title, back, children }: Props) {
  return (
    <div className="mb-5">
      {back && (
        <p className="mb-1">
          <Link
            href={back.href}
            data-testid="back-link"
            className="font-semibold text-primary hover:underline"
          >
            {back.label}
          </Link>
        </p>
      )}
      <div className="page-head">
        <h1 id="page-title" data-testid="page-title" className="text-title">
          {title}
        </h1>
        {children && <div className="page-tools">{children}</div>}
      </div>
    </div>
  );
}

/** Under the title of a list: its parts on the left, small filters on the right. */
export const ListFilters = ({ children }: { children: ReactNode }) => (
  <div className="list-filters">{children}</div>
);
