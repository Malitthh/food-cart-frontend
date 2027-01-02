import type { Applicant, ApplicationDetails } from '@/api/platform-schemas';
import { CATEGORY_NAMES } from '@/lib/labels';
import { RIDE_NAMES } from './words';

/** "51824753556" is easier to check as "51 824 753 556", which is how the register writes it. */
const readable = (abn: string) => abn.replace(/^(\d{2})(\d{3})(\d{3})(\d{3})$/, '$1 $2 $3 $4');

/** What somebody told us, for them to check and for the admin to read. What was not asked is left out. */
export function linesFrom(role: Applicant, details: ApplicationDetails): [string, string][] {
  const { name, abn, phone, line1, town, postalCode, sells, coldRoom, ride, plate, make, model } = details;
  const place = [line1, `${town ?? ''} ${postalCode ?? ''}`.trim()].filter(Boolean).join(', ');
  const lines: [string, string | null][] = [
    ['Name', name],
    ['Gets around', ride && RIDE_NAMES[ride]],
    ['Vehicle', plate && `${make} ${model}, ${plate}`],
    ['Sells', sells?.map((category) => CATEGORY_NAMES[category]).join(', ') ?? null],
    ['Cold room', role === 'store' ? (coldRoom ? 'Yes' : 'No') : null],
    [role === 'driver' ? 'Starts from' : 'Address', place],
    ['Phone', phone],
    ['ABN', abn && readable(abn)],
    ['Story', details.story],
  ];
  return lines.filter((line): line is [string, string] => Boolean(line[1]));
}

export function DetailsList({ role, details }: { role: Applicant; details: ApplicationDetails }) {
  return (
    <dl data-testid="join-details-list" className="details-list">
      {linesFrom(role, details).map(([name, value]) => (
        <div key={name}>
          <dt>{name}</dt>
          <dd className="whitespace-pre-line">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
