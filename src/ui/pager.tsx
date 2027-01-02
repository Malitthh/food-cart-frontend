import Link from 'next/link';
import { Icon } from './icon';

type Props = { page: number; pageSize: number; total: number; hrefOf: (page: number) => string };

export function Pager({ page, pageSize, total, hrefOf }: Props) {
  const last = Math.max(1, Math.ceil(total / pageSize));
  if (last === 1) return null;
  return (
    <nav aria-label="Pages" data-testid="pager" className="mt-10 flex items-center justify-center gap-4">
      {page > 1 && (
        <Link href={hrefOf(page - 1)} rel="prev" data-testid="pager-previous" className="btn btn-line state">
          <Icon name="back" />
          Previous
        </Link>
      )}
      <p data-testid="pager-page" className="tabular-nums">
        Page {page} of {last}
      </p>
      {page < last && (
        <Link href={hrefOf(page + 1)} rel="next" data-testid="pager-next" className="btn btn-line state">
          Next
          <Icon name="next" />
        </Link>
      )}
    </nav>
  );
}
