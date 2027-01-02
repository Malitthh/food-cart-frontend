import Link from 'next/link';
import type { Run } from '@/api/schemas';
import { timeName } from '@/lib/delivery';
import { formatMoney } from '@/lib/money';
import { vehicleName } from '@/lib/rides';
import { homesOf } from '@/lib/runs';
import { Icon } from '@/ui/icon';
import { RunTag } from '@/ui/tag';

/** A run as a driver sees it. The whole card opens it. */
export function RunLink({ run, now }: { run: Run; now: Date }) {
  const homes = homesOf(run);
  return (
    <Link
      data-testid="run-link"
      data-id={run.id}
      href={`/drive/${run.id}`}
      className="state flex items-center gap-4 rounded-lg border border-line p-4"
    >
      <span className="flex-1">
        <span className="block font-head text-heading font-bold">{timeName(run, now)}</span>
        <span className="mt-1 block">
          {run.warehouse.name}, {homes} {homes === 1 ? 'home' : 'homes'}, about {run.km} km
        </span>
        <span className="mt-2 flex items-center gap-3 tabular-nums">
          <RunTag status={run.status} /> {vehicleName(run.vehicle)}, {formatMoney(run.payCents)}
        </span>
      </span>
      <Icon name="next" />
    </Link>
  );
}
