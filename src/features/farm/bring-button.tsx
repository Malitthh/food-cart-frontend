'use client';

import { useSearchParams } from 'next/navigation';
import { toQuery } from '@/api/client';
import { lastDay } from '@/lib/forms';
import { dayParam } from '@/lib/params';
import { ButtonLink } from '@/ui/button';

/** Takes the chosen day along. For a day that is over, or too far away, the form starts with today. */
export function BringButton({ today }: { today: string }) {
  const chosen = dayParam(useSearchParams().get('day') ?? undefined);
  const day = chosen && chosen > today && chosen <= lastDay(today) ? chosen : undefined;
  return (
    <ButtonLink data-testid="announce-goods" href={`/farm/deliveries/new${toQuery({ day })}`} icon="add">
      Announce goods
    </ButtonLink>
  );
}
