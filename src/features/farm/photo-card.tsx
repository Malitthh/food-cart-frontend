'use client';

import { type DragEvent, useState } from 'react';
import type { OwnPhoto } from '@/api/schemas';
import { cx } from '@/lib/cx';
import { Button, IconButton } from '@/ui/button';
import { Confirm } from '@/ui/confirm';
import { StoredPhoto } from '@/ui/stored-photo';
import { PhotoTag } from '@/ui/tag';
import { CaptionField } from './caption-field';

type Props = {
  photo: OwnPhoto;
  /** Counted from 1, because people read it. */
  place: number;
  count: number;
  isCover: boolean;
  isBusy: boolean;
  onMove: (to: number) => void;
  /** Another photo was dropped here. */
  onDropped: (id: string) => void;
  onDelete: () => Promise<unknown>;
  onSaved: (photo: OwnPhoto) => void;
};

const KIND = 'text/photo';

/** One photo of the farm. It moves by mouse, and with the two arrows for everybody else. */
export function PhotoCard(props: Props) {
  const { photo, place, count, isCover, isBusy, onMove, onDropped, onDelete, onSaved } = props;
  const [isOver, setOver] = useState(false);
  const name = photo.caption || `Photo ${place}`;
  const over = (isInside: boolean) => (event: DragEvent) => {
    if (!event.dataTransfer.types.includes(KIND)) return;
    event.preventDefault();
    setOver(isInside);
  };
  return (
    <li
      data-testid="farm-photo"
      data-id={photo.id}
      className="photo-card"
      data-over={isOver || undefined}
      onDragOver={over(true)}
      onDragLeave={over(false)}
      onDrop={(event) => {
        over(false)(event);
        const id = event.dataTransfer.getData(KIND);
        if (id) onDropped(id);
      }}
    >
      {/* biome-ignore lint/a11y/noStaticElementInteractions: dragging is a second way, the arrows are the first */}
      <div
        draggable={count > 1}
        className={cx('photo-frame', count > 1 && 'cursor-grab')}
        onDragStart={(event) => {
          event.dataTransfer.setData(KIND, photo.id);
          event.dataTransfer.effectAllowed = 'move';
        }}
      >
        <StoredPhoto photo={photo} alt={name} eager={place === 1} />
        {isCover && <span className="photo-badge">Cover</span>}
      </div>
      <div className="grid content-start gap-3">
        <div className="flex min-h-11 items-center justify-between gap-2">
          <PhotoTag status={photo.status} />
          <span className="-mr-2.5 flex">
            <IconButton
              data-testid="farm-photo-earlier"
              icon="back"
              label={`Move earlier, ${name}`}
              aria-disabled={place === 1}
              onClick={() => onMove(place - 2)}
            />
            <IconButton
              data-testid="farm-photo-later"
              icon="next"
              label={`Move later, ${name}`}
              aria-disabled={place === count}
              onClick={() => onMove(place)}
            />
          </span>
        </div>
        {photo.status === 'rejected' && (
          <p className="text-[0.9375rem]">
            <span className="font-semibold">Why: </span>
            {photo.rejectionReason} Change the caption to ask again, or add another photo.
          </p>
        )}
        <CaptionField photo={photo} label="Caption" onSaved={onSaved} />
        <div className="-mr-3 flex flex-wrap justify-between gap-2">
          {photo.status === 'approved' && !isCover ? (
            <Button
              data-testid="farm-photo-cover"
              small
              look="line"
              aria-label={`Make cover, ${name}`}
              onClick={() => onMove(0)}
            >
              Make cover
            </Button>
          ) : (
            <span />
          )}
          <Confirm
            testId="delete-farm-photo"
            small
            look="text"
            button="Delete"
            label={`Delete ${name}`}
            title="Delete this photo?"
            yes="Delete it"
            isBusy={isBusy}
            onYes={onDelete}
          >
            It leaves your page at once, and we keep no copy.
          </Confirm>
        </div>
      </div>
    </li>
  );
}
