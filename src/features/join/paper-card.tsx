'use client';

import { useCallback, useState } from 'react';
import { api } from '@/api/browser';
import { messageOf } from '@/api/client';
import type { Application, DocumentKind } from '@/api/platform-schemas';
import { type OnProgress, uploadDocument } from '@/api/upload';
import { PhotoDrop, UploadList } from '@/features/photos/photo-drop';
import { useUploads } from '@/features/photos/use-uploads';
import { lastValidDay } from '@/lib/join-forms';
import { DateField } from '@/ui/date-field';
import { Tag } from '@/ui/tag';
import { useInTurn } from '@/ui/use-in-turn';
import { PaperPicture } from './paper-picture';
import { PAPER_HELP, PAPER_NAMES } from './words';

type Props = {
  wanted: Application['wanted'][number];
  paper: Application['documents'][number] | undefined;
  problem: string | undefined;
  today: string;
  /** Once an account is open a document can only be replaced, never taken away. */
  isOpen?: boolean;
  onChange: (application: Application) => void;
};

function stateOf({ wanted, paper, problem }: Pick<Props, 'wanted' | 'paper' | 'problem'>) {
  if (paper && !problem)
    return (
      <Tag tone="good" status="ready">
        Ready
      </Tag>
    );
  if (paper)
    return (
      <Tag tone="bad" status="needs-date">
        Needs a date
      </Tag>
    );
  return wanted.needed ? (
    <Tag tone="waiting" status="missing">
      Missing
    </Tag>
  ) : (
    <Tag tone="quiet" status="optional">
      If you have it
    </Tag>
  );
}

/** One document: what it is, its picture, and until when it is valid. Everything is saved at once. */
export function PaperCard({ wanted, paper, problem, today, isOpen, onChange }: Props) {
  const { kind, expires } = wanted;
  const name = PAPER_NAMES[kind as DocumentKind];
  const [dayProblem, setDayProblem] = useState<string | undefined>();
  const inTurn = useInTurn();

  const send = useCallback(
    async (file: File, onProgress: OnProgress) => onChange(await uploadDocument(kind, file, onProgress)),
    [kind, onChange],
  );
  const { uploads, add, remove, again } = useUploads(send);

  const save = (work: () => Promise<Application>) =>
    inTurn(async () => {
      setDayProblem(undefined);
      onChange(await work());
    }).catch((error: unknown) => setDayProblem(messageOf(error)));
  const saveDay = (day: string) => {
    if (paper && day !== paper.expires) save(() => api.setExpiry(paper.id, day));
  };

  return (
    <li data-testid="paper-card" data-id={kind} className="paper-card">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
        <h3 className="text-heading">{name}</h3>
        {stateOf({ wanted, paper, problem })}
      </div>
      <p className="text-ink-soft">{PAPER_HELP[kind]}</p>
      {paper && (
        <div className="paper-parts">
          <PaperPicture
            src={`/api/v1/application/documents/${paper.id}`}
            alt={`Your picture of: ${name}`}
            className="paper-picture"
          />
          <div className="grid content-start gap-4">
            {expires && (
              <DateField
                name={`expires-${kind}`}
                testId="paper-expires"
                label="Valid until"
                hint="Type it, such as 30 Jun 2028."
                value={paper.expires ?? ''}
                today={today}
                min={today}
                max={lastValidDay(today)}
                onDay={saveDay}
                error={dayProblem ?? (paper.expires ? problem : undefined)}
              />
            )}
            {!isOpen && (
              <button
                data-testid="paper-remove"
                type="button"
                onClick={() => save(() => api.removeDocument(paper.id))}
                className="w-fit font-semibold text-primary underline"
              >
                Remove this picture
              </button>
            )}
          </div>
        </div>
      )}
      <PhotoDrop
        button={paper ? 'Use another picture' : 'Add a picture'}
        hint="JPEG, PNG or WebP, up to 8 MB. All four corners must be in it."
        onFiles={(files) => add(files.slice(0, 1), 1)}
      />
      <UploadList uploads={uploads} onAgain={again} onRemove={remove} />
    </li>
  );
}
