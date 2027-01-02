import type { Application } from '@/api/platform-schemas';
import { formatMoment } from '@/lib/dates';
import { ButtonLink } from '@/ui/button';
import { Icon, type IconName } from '@/ui/icon';
import { TakeBack } from './send';
import { AFTER_YES } from './words';

type Stage = { icon: IconName; title: string; text: string; isNow?: boolean };

const THEN = { restaurant: 'basket', farmer: 'barn', store: 'store', driver: 'wheel' } as const;

/** After sending: what happens now, and what comes then. */
export function Waiting({ application: { role, sentAt } }: { application: Application }) {
  const stages: Stage[] = [
    { icon: 'check', title: 'We have everything', text: sentAt ? `Sent on ${formatMoment(sentAt)}` : '' },
    {
      icon: 'search',
      title: 'We are reading it now',
      text: 'Somebody from Freshbee looks at every document. You see the answer here.',
      isNow: true,
    },
    { icon: THEN[role], title: AFTER_YES[role].title, text: AFTER_YES[role].text },
  ];
  return (
    <div className="grid gap-6">
      <ol data-testid="join-stages" className="join-stages">
        {stages.map(({ icon, title, text, isNow }) => (
          <li data-testid="join-stage" key={title} aria-current={isNow ? 'step' : undefined}>
            <span className="join-number">
              <Icon name={icon} size={18} />
            </span>
            <span>
              <span className="block font-semibold">{title}</span>
              <span className="block text-ink-soft">{text}</span>
            </span>
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap gap-3">
        <ButtonLink data-testid="to-shop" href="/" look="soft">
          Look around the shop
        </ButtonLink>
        <TakeBack />
      </div>
    </div>
  );
}
