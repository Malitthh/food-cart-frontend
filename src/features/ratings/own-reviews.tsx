import { getApi } from '@/api/server';
import { pageParam, type RawParams } from '@/lib/params';
import { Empty } from '@/ui/empty';
import { PageHead } from '@/ui/page-head';
import { Pager } from '@/ui/pager';
import { RatingList } from './rating-list';
import { Summary } from './summary';

/** The page on which a store or a driver reads what buyers think of them. */
export async function OwnReviews({ path, params }: { path: string; params: RawParams }) {
  const api = await getApi();
  const [ratings, summary] = await Promise.all([
    api.ratings({ page: pageParam(params.page), pageSize: 12 }),
    api.ratingSummary(),
  ]);
  return (
    <div className="max-w-3xl">
      <PageHead title="Reviews" />
      {summary.count === 0 ? (
        <Empty icon="star" title="No reviews yet">
          Customers can write one after each delivery.
        </Empty>
      ) : (
        <div className="grid gap-8">
          <Summary title="Your average" summary={summary} />
          <RatingList ratings={ratings.data} now={new Date()} />
        </div>
      )}
      <Pager {...ratings} hrefOf={(page) => `${path}?page=${page}`} />
    </div>
  );
}
