'use client';

import { useCallback, useState } from 'react';
import { api } from '@/api/browser';
import { messageOf } from '@/api/client';
import type { OwnPhoto } from '@/api/schemas';
import { type OnProgress, uploadFarmPhoto } from '@/api/upload';
import { PhotoDrop, UploadList } from '@/features/photos/photo-drop';
import { useUploads } from '@/features/photos/use-uploads';
import { PHOTO } from '@/lib/limits';
import { useToast } from '@/ui/toast';
import { useAction } from '@/ui/use-action';
import { useInTurn } from '@/ui/use-in-turn';
import { PhotoCard } from './photo-card';
import { coverOf, moved } from './photo-order';

/** All photos of a farm: add, describe, put in order, delete. Everything here is saved at once. */
export function PhotoBoard({ first }: { first: OwnPhoto[] }) {
  const [photos, setPhotos] = useState(first);
  const [said, setSaid] = useState('');
  const { run, isBusy } = useAction();
  const inTurn = useInTurn();
  const toast = useToast();

  const send = useCallback(async (file: File, onProgress: OnProgress) => {
    const photo = await uploadFarmPhoto(file, onProgress);
    setPhotos((all) => [...all, photo]);
    setSaid(`${file.name} is here and waits for Freshbee`);
  }, []);
  const { uploads, add, remove, again } = useUploads(send);

  const saved = useCallback((photo: OwnPhoto) => {
    setPhotos((all) => all.map((one) => (one.id === photo.id ? photo : one)));
  }, []);

  const move = (from: number, to: number) => {
    const next = moved(photos, from, to);
    if (next === photos) return;
    setPhotos(next);
    setSaid(`Photo ${from + 1} is number ${to + 1} of ${next.length} now`);
    inTurn(() => api.orderPhotos(next.map(({ id }) => id))).catch(async (error: unknown) => {
      toast(messageOf(error), true);
      // Another window may have added or deleted one, so the screen starts from what is true.
      setPhotos(await api.ownPhotos().catch(() => photos));
    });
  };

  const drop = async (id: string) => {
    const isGone = await run(() => api.deletePhoto(id), 'The photo is deleted');
    if (isGone) setPhotos((all) => all.filter((photo) => photo.id !== id));
  };

  const cover = coverOf(photos);
  const room = PHOTO.onePage - photos.length;
  return (
    <div className="grid gap-5">
      <PhotoDrop
        multiple
        button={photos.length === 0 ? 'Add your first photos' : 'Add photos'}
        full={room > 0 ? undefined : `You have ${PHOTO.onePage} photos, and that is all. Delete one first.`}
        onFiles={(files) => add(files, room)}
      />
      <UploadList uploads={uploads} onAgain={again} onRemove={remove} />
      <p role="status" className="sr-only">
        {said}
      </p>
      {photos.length > 0 && (
        <ul data-testid="farm-photo-list" aria-label="Your photos" className="photo-cards">
          {photos.map((photo, index) => (
            <PhotoCard
              key={photo.id}
              photo={photo}
              place={index + 1}
              count={photos.length}
              isCover={photo.id === cover}
              isBusy={isBusy}
              onMove={(to) => move(index, to)}
              onDropped={(id) =>
                move(
                  photos.findIndex((one) => one.id === id),
                  index,
                )
              }
              onDelete={() => drop(photo.id)}
              onSaved={saved}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
