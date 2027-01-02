'use client';

import { useEffect, useState } from 'react';
import type { OwnProduct } from '@/api/schemas';
import { CropDialog } from '@/features/photos/crop-dialog';
import { PhotoDrop } from '@/features/photos/photo-drop';
import { NO_PICTURE, PICTURES, pictureName } from '@/lib/pictures';
import { PRODUCT_PHOTO_HINT, photoProblem } from '@/lib/uploads';
import { Button } from '@/ui/button';
import { Confirm } from '@/ui/confirm';
import { ErrorText, Select } from '@/ui/field';
import { Notice } from '@/ui/notice';
import { Photo } from '@/ui/photo';
import { useAction } from '@/ui/use-action';
import type { Side } from './sides';
import { TilePreview } from './tile-preview';

/** A photo that is cut and waits for the form to be sent. */
export type NewPhoto = { file: File; cut: Blob; url: string };

type Props = {
  side: Side;
  product: OwnProduct | undefined;
  image: string;
  onImage: (image: string) => void;
  photo: NewPhoto | null;
  onPhoto: (photo: NewPhoto | null) => void;
  error?: string;
  /** The words of the preview. */
  words: { name: string; unit: string; farm: string; priceCents: number | null };
};

function SavedPhoto({ side, product }: { side: Side; product: OwnProduct }) {
  const { run, isBusy } = useAction();
  const { newPhoto, photoId } = product;
  const isRefused = newPhoto?.status === 'rejected';
  const id = newPhoto?.id ?? photoId;
  if (!id) return null;
  return (
    <div className="grid justify-items-start gap-2 text-[0.9375rem]">
      {isRefused && <Notice>Freshbee declined your photo: {newPhoto.rejectionReason}</Notice>}
      {newPhoto?.status === 'draft' && <p>Your new photo waits for Freshbee.</p>}
      {!newPhoto && <p>{side.photoIsHere}</p>}
      <Confirm
        testId="delete-product-photo"
        small
        button="Delete this photo"
        title="Delete this photo?"
        yes="Delete it"
        isBusy={isBusy}
        onYes={() => run(() => side.dropPhoto(product.id, id), 'The photo is deleted')}
      >
        {newPhoto && photoId
          ? 'The photo that is in the shop now stays there.'
          : 'The picture from our list takes its place.'}
      </Confirm>
    </div>
  );
}

/** A picture from our list, or a photo of one's own, and what the tile in the shop makes of it. */
export function PictureField(props: Props) {
  const { side, product, image, onImage, photo, onPhoto, error, words } = props;
  const [file, setFile] = useState<File | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const url = photo?.url;
  useEffect(() => () => void (url && URL.revokeObjectURL(url)), [url]);

  const take = ([chosen]: File[]) => {
    if (!chosen) return;
    const found = photoProblem(chosen);
    setProblem(found);
    if (!found) setFile(chosen);
  };
  const waits = product?.newPhoto?.status === 'draft' ? product.newPhoto.id : null;
  return (
    <div className="grid content-start gap-5">
      <TilePreview
        {...words}
        picture={
          url ? (
            // biome-ignore lint/performance/noImgElement: this photo is still on the device of the person
            <img src={url} alt="" className="aspect-square w-full" />
          ) : (
            <Photo image={image} photoId={waits ?? product?.photoId} sizes="240px" className="w-full" />
          )
        }
      />
      <Select
        name="image"
        label="Picture from our list"
        value={image}
        onChange={(event) => onImage(event.target.value)}
        error={error}
      >
        {[NO_PICTURE, ...PICTURES].map((key) => (
          <option key={key} value={key}>
            {pictureName(key)}
          </option>
        ))}
      </Select>
      {photo ? (
        <div className="grid justify-items-start gap-2 text-[0.9375rem]">
          <p>{side.photoGoesAlong}</p>
          <div className="flex flex-wrap gap-2">
            <Button data-testid="picture-change" small look="line" onClick={() => setFile(photo.file)}>
              Change the part
            </Button>
            <Button data-testid="picture-remove" small look="text" onClick={() => onPhoto(null)}>
              Remove
            </Button>
          </div>
        </div>
      ) : (
        <>
          {product && <SavedPhoto side={side} product={product} />}
          <PhotoDrop button="Add a photo" hint={PRODUCT_PHOTO_HINT} onFiles={take} />
        </>
      )}
      <ErrorText id="photo-problem" testId="photo-problem">
        {problem ?? undefined}
      </ErrorText>
      {file && (
        <CropDialog
          file={file}
          onClose={() => setFile(null)}
          onCut={(cut) => {
            onPhoto({ file, cut, url: URL.createObjectURL(cut) });
            setFile(null);
          }}
        />
      )}
    </div>
  );
}
