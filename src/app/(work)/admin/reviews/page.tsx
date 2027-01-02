import type { Metadata } from 'next';
import { toQuery } from '@/api/client';
import { RATED, type RatedPerson, type RatingSummary } from '@/api/platform-schemas';
import { getApi } from '@/api/server';
import { RatedPeople } from '@/features/ratings/rated-people';
import { RatingList } from '@/features/ratings/rating-list';
import { idParam, oneOf, pageParam, type RawParams } from '@/lib/params';
import { Empty } from '@/ui/empty';
import { FilterLinks } from '@/ui/filter-links';
import { ListFilters, PageHead } from '@/ui/page-head';
import { Pager } from '@/ui/pager';
import { Tabs } from '@/ui/tabs';

export const metadata: Metadata = { title: 'Reviews' };

const PATH = '/admin/reviews';
const NAMES = { store: 'Stores', driver: 'Drivers' };
const lowOf = ({ byStars: [one = 0, two = 0] }: RatingSummary) => one + two;

/** First who it is about, because that is whom an admin calls. Then every word, newest first. */
export default async function AdminReviewsPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const params = await searchParams;
  const low = params.low === 'true' || undefined;
  const api = await getApi();
  const [people, { ratings: all }] = await Promise.all([api.ratedPeople(), api.overview()]);
  const person = people.find(({ id }) => id === idParam(params.who));
  const about = person?.about ?? oneOf(RATED, params.about);
  const who = person?.id;
  const ratings = await api.ratings({ about, who, low, page: pageParam(params.page), pageSize: 24 });

  const hrefOf = (change: Record<string, string | number | boolean | undefined>) =>
    PATH + toQuery({ about, who, low, ...change });
  const cardOf = (kind: RatedPerson['about'], summary: RatingSummary) => (
    <RatedPeople
      title={NAMES[kind]}
      summary={summary}
      people={people.filter((one) => one.about === kind)}
      chosen={who}
      hrefOf={({ id }) =>
        id === who ? hrefOf({ who: undefined }) : PATH + toQuery({ about: kind, who: id, low })
      }
    />
  );
  const lows = { store: lowOf(all.stores), driver: lowOf(all.drivers) };
  const lowHere = person ? person.low : about ? lows[about] : lows.store + lows.driver;
  return (
    <>
      <PageHead title="Reviews" />
      <div className="rated-cards">
        {cardOf('store', all.stores)}
        {cardOf('driver', all.drivers)}
      </div>
      <ListFilters>
        <Tabs
          testId="rating-tabs"
          label="About"
          entries={[
            { key: 'all', label: 'All', href: PATH + toQuery({ low }), isActive: !about },
            ...RATED.map((kind) => ({
              key: kind,
              label: NAMES[kind],
              href: PATH + toQuery({ about: kind, low }),
              isActive: about === kind && !person,
            })),
            ...(person ? [{ key: 'person', label: person.name, href: hrefOf({}), isActive: true }] : []),
          ]}
        />
        <FilterLinks
          testId="star-filter"
          label="Stars"
          isJoined
          entries={[
            { key: 'all', label: 'All stars', href: hrefOf({ low: undefined }), isActive: !low },
            {
              key: 'low',
              label: 'Not happy',
              count: lowHere,
              href: hrefOf({ low: true }),
              isActive: Boolean(low),
            },
          ]}
        />
      </ListFilters>
      {ratings.data.length === 0 ? (
        <Empty icon="star" title="Nothing in this list">
          {low ? 'Nobody gave one or two stars.' : 'Customers can write a review after each delivery.'}
        </Empty>
      ) : (
        <RatingList ratings={ratings.data} now={new Date()} withName={!person} />
      )}
      <Pager {...ratings} hrefOf={(page) => hrefOf({ page })} />
    </>
  );
}
