'use client';

import { type DragEvent, useState } from 'react';
import { PHOTO } from '@/lib/limits';
import { PHOTO_HINT } from '@/lib/uploads';
import { Button, IconButton } from '@/ui/button';
import { Icon } from '@/ui/icon';
import type { Upload } from './use-uploads';

type Props = {
  button: string;
  onFiles: (files: File[]) => void;
  /** Said instead of the button when nothing more fits. */
  full?: string;
  multiple?: boolean;
  hint?: string;
};

/** A button for the files, and a place to drop them. The button is a real file field, so it works everywhere. */
export function PhotoDrop({ button, onFiles, full, multiple, hint = PHOTO_HINT }: Props) {
  const [isOver, setOver] = useState(false);
  const over = (isInside: boolean) => (event: DragEvent) => {
    // A photo of the page that is dragged to another place is no new file.
    if (!event.dataTransfer.types.includes('Files')) return;
    event.preventDefault();
    setOver(isInside);
  };
  const onDrop = (event: DragEvent) => {
    over(false)(event);
    const files = [...event.dataTransfer.files];
    if (files.length > 0 && !full) onFiles(files);
  };
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: dropping is a second way, the button is the first
    <div
      className="photo-drop"
      data-over={isOver || undefined}
      onDragEnter={over(true)}
      onDragOver={over(true)}
      onDragLeave={over(false)}
      onDrop={onDrop}
    >
      {full ? (
        <p>{full}</p>
      ) : (
        <>
          <label className="btn state btn-line">
            <Icon name="images" size={20} />
            {button}
            <input
              data-testid="photo-input"
              type="file"
              multiple={multiple}
              accept={PHOTO.types.join()}
              className="sr-only"
              onChange={(event) => {
                onFiles([...(event.target.files ?? [])]);
                // The same file can be chosen again after a mistake.
                event.target.value = '';
              }}
            />
          </label>
          <p className="text-[0.9375rem] text-ink-soft">
            <span className="max-sm:hidden">Or drop {multiple ? 'them' : 'it'} here. </span>
            {hint}
          </p>
        </>
      )}
    </div>
  );
}

type ListProps = { uploads: Upload[]; onAgain: (key: string) => void; onRemove: (key: string) => void };

/** What happens to each file: waiting, how far it is, or what went wrong and what to do. */
export function UploadList({ uploads, onAgain, onRemove }: ListProps) {
  return (
    <ul data-testid="upload-list" aria-label="Photos on their way" className="grid gap-2 empty:hidden">
      {uploads.map(({ key, file, state, part, problem }) => (
        <li data-testid="upload" key={key} className="upload upload-row">
          <div className="min-w-0">
            <p className="truncate font-semibold">{file.name}</p>
            {problem ? (
              <p role="alert" className="text-[0.9375rem] font-medium text-error">
                {problem}
              </p>
            ) : (
              <progress
                aria-label={`${file.name}, sent`}
                value={state === 'waiting' ? 0 : part}
                className="upload-bar"
              />
            )}
          </div>
          {state === 'failed' && (
            <Button
              data-testid="upload-again"
              look="line"
              small
              aria-label={`Try again, ${file.name}`}
              onClick={() => onAgain(key)}
            >
              Try again
            </Button>
          )}
          {problem && (
            <IconButton
              data-testid="upload-remove"
              icon="close"
              label={`Remove ${file.name} from this list`}
              onClick={() => onRemove(key)}
            />
          )}
        </li>
      ))}
    </ul>
  );
}
