import Link from 'next/link';
import type { Run } from '@/api/schemas';
import { dayName, windowName } from '@/lib/delivery';
import { vehicleName } from '@/lib/rides';
import { homesOf } from '@/lib/runs';
import { RunTag } from '@/ui/tag';

/** Runs with their driver. The whole line opens the run. */
export function RunTable({ runs, now }: { runs: Run[]; now: Date }) {
  return (
    <table id="run-table" data-testid="run-table" className="stack-table [--facts:2]">
      <caption className="sr-only">Runs</caption>
      <thead>
        <tr>
          <th scope="col">When</th>
          <th scope="col">Run</th>
          <th scope="col">Driver</th>
          <th scope="col" className="num">
            Homes
          </th>
          <th scope="col" className="num">
            Way
          </th>
          <th scope="col" className="at-end">
            State
          </th>
        </tr>
      </thead>
      <tbody>
        {runs.map((run) => (
          <tr
            data-testid="run-row"
            data-id={run.id}
            data-status={run.status}
            className="run-row"
            key={run.id}
          >
            <th scope="row">
              <Link data-testid="run-table-link" href={`/store/runs/${run.id}`} className="cover-link">
                {dayName(run.day, now)}
                <span className="sr-only">, </span>
                <span className="under whitespace-nowrap">{windowName(run.window)}</span>
              </Link>
            </th>
            <td>
              <span className="whitespace-nowrap tabular-nums">{run.number}</span>
              <span className="under">{run.warehouse.name}</span>
            </td>
            <td className="whitespace-nowrap">
              {run.driver.name}
              <span className="under whitespace-nowrap tabular-nums">{vehicleName(run.vehicle)}</span>
            </td>
            <td data-label="Homes" className="num">
              {homesOf(run)}
            </td>
            <td data-label="Way" className="num whitespace-nowrap">
              {run.km} km
            </td>
            <td className="at-end">
              <RunTag status={run.status} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
