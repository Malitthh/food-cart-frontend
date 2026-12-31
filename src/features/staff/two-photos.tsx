import { Photo } from '@/ui/photo';

type Props = {
  /** What the shop shows now, when the product is there already. */
  now: { image: string; photoId: string | null } | null;
  newId: string;
  eager?: boolean;
};

/** The old picture and the new one beside each other, equally large: only like this somebody can compare them. */
export function TwoPhotos({ now, newId, eager }: Props) {
  const photo = 'w-full rounded-lg';
  return (
    <div className="two-photos">
      {now && (
        <figure>
          <Photo image={now.image} photoId={now.photoId} eager={eager} sizes="240px" className={photo} />
          <figcaption>In the shop now</figcaption>
        </figure>
      )}
      <figure>
        <Photo image="basket" photoId={newId} eager={eager} sizes="240px" className={photo} />
        <figcaption>New photo</figcaption>
      </figure>
    </div>
  );
}
