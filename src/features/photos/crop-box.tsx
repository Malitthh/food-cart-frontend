'use client';

import { type PointerEvent, type Ref, useRef } from 'react';
import { type Crop, mostZoom, movedTo, type Size, zoomed, zoomOf } from '@/lib/crop';

type SlideProps = {
  name: string;
  label: string;
  min: number;
  max: number;
  value: number;
  onValue: (value: number) => void;
};

function Slide({ name, label, min, max, value, onValue }: SlideProps) {
  const id = `crop-${name}`;
  return (
    <div className="crop-slide">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        data-testid={id}
        type="range"
        min={min}
        max={max}
        step="any"
        value={value}
        disabled={min === max}
        onChange={(event) => onValue(event.target.valueAsNumber)}
        // Around it may be the form of the product, which is not finished yet.
        onKeyDown={(event) => event.key === 'Enter' && event.preventDefault()}
      />
    </div>
  );
}

type Props = {
  src: string;
  size: Size;
  crop: Crop;
  onCrop: (crop: Crop) => void;
  photo: Ref<HTMLImageElement>;
};

/** The square of the shop over a photo. It moves by mouse or finger, and with the sliders for everybody else. */
export function CropBox({ src, size, crop, onCrop, photo }: Props) {
  const from = useRef<{ x: number; y: number; crop: Crop } | null>(null);
  const percent = (part: number) => `${(part / crop.side) * 100}%`;
  const start = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    from.current = { x: event.clientX, y: event.clientY, crop };
  };
  const move = (event: PointerEvent<HTMLDivElement>) => {
    if (!from.current) return;
    const perPixel = crop.side / event.currentTarget.clientWidth;
    const { x, y, crop: first } = from.current;
    const left = first.x - (event.clientX - x) * perPixel;
    const top = first.y - (event.clientY - y) * perPixel;
    onCrop(movedTo(crop, size, left, top));
  };
  const end = () => {
    from.current = null;
  };
  return (
    <div className="grid gap-4">
      <div
        data-testid="crop-box"
        className="crop-box"
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
      >
        {/* biome-ignore lint/performance/noImgElement: this file is still on the device of the person */}
        <img
          ref={photo}
          src={src}
          alt="The part that customers will see"
          draggable={false}
          style={{
            width: percent(size.width),
            height: percent(size.height),
            left: percent(-crop.x),
            top: percent(-crop.y),
          }}
        />
      </div>
      <div className="grid gap-2">
        <Slide
          name="zoom"
          label="Closer"
          min={1}
          max={mostZoom(size)}
          value={zoomOf(crop, size)}
          onValue={(zoom) => onCrop(zoomed(crop, size, zoom))}
        />
        <Slide
          name="left"
          label="Left or right"
          min={0}
          max={size.width - crop.side}
          value={crop.x}
          onValue={(x) => onCrop(movedTo(crop, size, x, crop.y))}
        />
        <Slide
          name="top"
          label="Up or down"
          min={0}
          max={size.height - crop.side}
          value={crop.y}
          onValue={(y) => onCrop(movedTo(crop, size, crop.x, y))}
        />
      </div>
    </div>
  );
}
