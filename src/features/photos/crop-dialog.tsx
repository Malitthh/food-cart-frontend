'use client';

import { useEffect, useRef, useState } from 'react';
import { type Crop, cropProblem, firstCrop, type Size } from '@/lib/crop';
import { Button } from '@/ui/button';
import { Dialog } from '@/ui/dialog';
import { Notice } from '@/ui/notice';
import { CropBox } from './crop-box';
import { cutSquare } from './cut';

const UNREADABLE = 'We cannot open this photo. Try another one.';

type Props = { file: File; onClose: () => void; onCut: (photo: Blob) => void };

/** Asks which square of a photo the shop shows. Nothing is sent before the whole form is. */
export function CropDialog({ file, onClose, onCut }: Props) {
  const [opened, setOpened] = useState<{ src: string; size: Size } | null>(null);
  const [crop, setCrop] = useState<Crop | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [isBusy, setBusy] = useState(false);
  const photo = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const src = URL.createObjectURL(file);
    const image = new Image();
    let isCurrent = true;
    image.onload = () => {
      if (!isCurrent) return;
      const size = { width: image.naturalWidth, height: image.naturalHeight };
      setProblem(cropProblem(size));
      setCrop(firstCrop(size));
      setOpened({ src, size });
    };
    image.onerror = () => isCurrent && setProblem(UNREADABLE);
    image.src = src;
    return () => {
      isCurrent = false;
      URL.revokeObjectURL(src);
    };
  }, [file]);

  const cut = async () => {
    if (!photo.current || !crop) return;
    setBusy(true);
    try {
      onCut(await cutSquare(photo.current, crop));
    } catch {
      setProblem(UNREADABLE);
      setBusy(false);
    }
  };
  return (
    <Dialog testId="crop-photo" open onClose={onClose} title="Choose the part to show">
      <div className="grid gap-5 px-6 pb-6">
        {problem && <Notice>{problem}</Notice>}
        {!problem && opened && crop && <CropBox {...opened} crop={crop} onCrop={setCrop} photo={photo} />}
        <div className="flex flex-wrap justify-end gap-3">
          <Button data-testid="crop-photo-cancel" look="text" onClick={onClose}>
            Go back
          </Button>
          {!problem && (
            <Button data-testid="crop-photo-confirm" busy={isBusy || !opened} onClick={cut}>
              Use this photo
            </Button>
          )}
        </div>
      </div>
    </Dialog>
  );
}
