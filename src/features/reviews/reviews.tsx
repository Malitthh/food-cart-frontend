import type { Product, User } from '@/api/schemas';
import { getApi } from '@/api/server';
import { formatDay } from '@/lib/dates';
import { Pager } from '@/ui/pager';
import { Rating, Stars } from './rating';
import { ReviewForm } from './review-form';

const PAGE_SIZE = 4;

type Props = { product: Product; visitor: User | null; page: number };

/** What customers say. The form is only there for somebody who got this product delivered. */
export async function Reviews({ product, visitor, page }: Props) {
  const api = await getApi();
  const [reviews, own] = await Promise.all([
    api.reviews(product.id, { page, pageSize: PAGE_SIZE }),
    visitor?.role === 'customer' ? api.ownReview(product.id) : null,
  ]);
  const canWrite = own?.allowed ?? false;

  return (
    <section data-testid="reviews-section" aria-labelledby="reviews" className="mt-16 scroll-mt-40">
      <div className="mb-5 flex flex-wrap items-baseline gap-x-5 gap-y-1">
        <h2 id="reviews" className="text-title">
          Reviews
        </h2>
        <Rating rating={product.rating} long />
      </div>
      <div className="grid gap-x-14 gap-y-8 lg:grid-cols-[1.2fr_1fr]">
        <div>
          {reviews.data.length === 0 ? (
            <p className="text-ink-soft">
              Nobody has reviewed this yet. {!canWrite && 'You can, once it was delivered to you.'}
            </p>
          ) : (
            <ul data-testid="review-list" className="divide-y divide-line border-y border-line">
              {reviews.data.map(({ id, stars, text, author, at }) => (
                <li data-testid="review" data-id={id} key={id} className="review py-4">
                  <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <Stars stars={stars} />
                    <span className="font-semibold">{author}</span>
                    <time dateTime={at} className="text-[0.9375rem] text-ink-soft">
                      {formatDay(at)}
                    </time>
                  </p>
                  {text && <p className="mt-1.5 max-w-prose">{text}</p>}
                </li>
              ))}
            </ul>
          )}
          <Pager
            page={reviews.page}
            pageSize={reviews.pageSize}
            total={reviews.total}
            hrefOf={(next) => `/products/${product.id}?reviews=${next}#reviews`}
          />
        </div>
        {own && canWrite && <ReviewForm key={own.review?.at} productId={product.id} review={own.review} />}
      </div>
    </section>
  );
}
