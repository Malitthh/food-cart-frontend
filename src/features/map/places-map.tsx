'use client';

import { useEffect, useRef, useState } from 'react';
import { cx } from '@/lib/cx';
import 'maplibre-gl/dist/maplibre-gl.css';

export type MapPlace = {
  id: string;
  name: string;
  kind: 'warehouse' | 'farm' | 'home';
  lat: number;
  lng: number;
  /** The number of a stop on a run. */
  number?: number;
};

type Props = {
  places: MapPlace[];
  label: string;
  /** Joins the places with straight dashed lines: the order of the stops, not the roads. */
  isRoute?: boolean;
  className?: string;
};

/** Loads only when it comes into view, because the map is larger than the rest of the page. */
export function PlacesMap({ places, label, isRoute, className }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [isBroken, setBroken] = useState(false);
  const key = JSON.stringify(places);

  useEffect(() => {
    const element = box.current;
    if (!element) return;
    let remove: (() => void) | undefined;
    let isGone = false;
    const watcher = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      watcher.disconnect();
      import('./draw')
        .then(({ drawMap }) => drawMap(element, JSON.parse(key) as MapPlace[], { label, isRoute }))
        .then((clear) => {
          remove = clear;
          if (isGone) clear();
        })
        .catch(() => setBroken(true));
    });
    watcher.observe(element);
    return () => {
      isGone = true;
      watcher.disconnect();
      remove?.();
    };
  }, [key, label, isRoute]);

  if (isBroken) {
    return <p className="mt-3 text-ink-soft">The map did not load. The list has the same places.</p>;
  }
  return (
    <figure className={cx('flex flex-col', className)}>
      <div className="places-map">
        <div ref={box} className="h-full" />
      </div>
      {isRoute && (
        <figcaption className="mt-2 text-[0.9375rem] text-ink-soft">
          The dashed line shows the order of the stops, not the road. A home stands in the middle of its
          suburb.
        </figcaption>
      )}
    </figure>
  );
}
