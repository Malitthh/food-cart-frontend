import type { CalendarEntry, Role } from '@/api/schemas';
import { Icon } from '@/ui/icon';
import { KIND_ICONS, linesOf } from './words';

const SHOWN = 2;

/** A day inside the month: two short lines where there is room, and one dot for each kind on a phone. */
export function DayMarks({ entries, viewer }: { entries: CalendarEntry[]; viewer: Role }) {
  const lines = linesOf(entries, viewer);
  // One more line takes no more room than the words "1 more".
  const cut = lines.length > SHOWN + 1 ? SHOWN : lines.length;
  return (
    <>
      <span className="day-dots">
        {lines.map(({ text, isAlarm }) => (
          <span key={text} data-alarm={isAlarm} />
        ))}
      </span>
      <span className="day-lines">
        {lines.slice(0, cut).map(({ kind, text, isAlarm }) => (
          <span key={text} data-alarm={isAlarm}>
            <Icon name={isAlarm ? 'warning' : KIND_ICONS[kind]} size={15} />
            <span>{text}</span>
          </span>
        ))}
        {cut < lines.length && <span className="day-more">{lines.length - cut} more</span>}
      </span>
    </>
  );
}
