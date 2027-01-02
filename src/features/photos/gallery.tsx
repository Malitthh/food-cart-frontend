'use client';

import {
  createContext,
  type KeyboardEvent,
  type ReactNode,
  use,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import type { Photo } from '@/api/schemas';
import { cx } from '@/lib/cx';
import { IconButton } from '@/ui/button';
import { StoredPhoto } from '@/ui/stored-photo';
import { altOf } from './alt';

type Shown = { photos: Photo[]; farm: string; open: (index: number) => void };
const Gallery = createContext<Shown | null>(null);

/** A photo on the page. A click shows it large. */
export function GalleryPhoto({ index, className }: { index: number; className?: string }) {
  const gallery = use(Gallery);
  const photo = gallery?.photos[index];
  if (!gallery || !photo) return null;
  return (
    <button
      data-testid="gallery-photo"
      type="button"
      className={cx('gallery-photo', className)}
      aria-label={`${altOf(photo, gallery.farm)}, show it large`}
      onClick={() => gallery.open(index)}
    >
      <StoredPhoto photo={photo} alt="" eager={index === 0} />
    </button>
  );
}

const SETTLED = 120;

/** All photos in one strip, so a finger moves it as people expect. The arrows move the same strip. */
function Strip({ photos, farm, first }: { photos: Photo[]; farm: string; first: number }) {
  const [index, setIndex] = useState(first);
  const strip = useRef<HTMLUListElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const count = photos.length;

  useEffect(() => {
    strip.current?.children[first]?.scrollIntoView({ behavior: 'instant', block: 'nearest' });
    return () => clearTimeout(timer.current);
  }, [first]);

  const goTo = (to: number) => {
    if (to < 0 || to >= count) return;
    setIndex(to);
    strip.current?.children[to]?.scrollIntoView({ block: 'nearest', inline: 'start' });
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!step) return;
    event.preventDefault();
    goTo(index + step);
  };
  const onScroll = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const { scrollLeft = 0, clientWidth = 0 } = strip.current ?? {};
      if (clientWidth > 0) setIndex(Math.round(scrollLeft / clientWidth));
    }, SETTLED);
  };
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: the arrow keys do what the two buttons in here do
    <div className="lightbox-body" onKeyDown={onKeyDown}>
      <IconButton
        data-testid="lightbox-close"
        icon="close"
        label="Close"
        className="lightbox-close"
        onClick={() => window.history.back()}
      />
      <ul ref={strip} className="lightbox-strip" onScroll={onScroll}>
        {photos.map((photo, place) => (
          <li data-testid="lightbox-photo" data-id={photo.id} key={photo.id} aria-hidden={place !== index}>
            <figure>
              <StoredPhoto photo={photo} alt={altOf(photo, farm)} />
              {photo.caption && <figcaption>{photo.caption}</figcaption>}
            </figure>
          </li>
        ))}
      </ul>
      {count > 1 && (
        <div className="lightbox-steps">
          <IconButton
            data-testid="lightbox-previous"
            icon="back"
            label="Photo before"
            aria-disabled={index === 0}
            onClick={() => goTo(index - 1)}
          />
          <p role="status" className="min-w-16 text-center tabular-nums">
            {index + 1} of {count}
          </p>
          <IconButton
            data-testid="lightbox-next"
            icon="next"
            label="Next photo"
            aria-disabled={index === count - 1}
            onClick={() => goTo(index + 1)}
          />
        </div>
      )}
    </div>
  );
}

/** Holds the photos of a farm and the window that shows them large. "Back" closes it, like a page. */
export function GalleryProvider({ photos, farm, children }: Omit<Shown, 'open'> & { children: ReactNode }) {
  const [first, setFirst] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const isOpen = first !== null;

  const openAt = (index: number) => {
    window.history.pushState(null, '');
    setFirst(index);
  };

  // Before the strip scrolls to its first photo: nothing scrolls in a window that is still closed.
  useLayoutEffect(() => {
    if (!isOpen) return;
    if (!dialog.current?.open) dialog.current?.showModal();
    // Closing gives the keyboard back to the photo that was pressed.
    const close = () => dialog.current?.close();
    window.addEventListener('popstate', close);
    return () => window.removeEventListener('popstate', close);
  }, [isOpen]);

  return (
    <Gallery value={{ photos, farm, open: openAt }}>
      {children}
      {isOpen && (
        <dialog
          data-testid="lightbox"
          ref={dialog}
          aria-label={`Photos of ${farm}`}
          className="lightbox"
          onClose={() => setFirst(null)}
          onCancel={(event) => {
            event.preventDefault();
            window.history.back();
          }}
        >
          <Strip photos={photos} farm={farm} first={first} />
        </dialog>
      )}
    </Gallery>
  );
}
