import { getVisitor } from '@/api/server';
import { ROLE_NAMES } from '@/lib/labels';
import { ButtonLink } from '@/ui/button';
import { Empty } from '@/ui/empty';
import { homeOf } from './menu';

/** The 403 page. It says who you are here, because the usual reason is the wrong account. */
export async function NotForYou() {
  const visitor = await getVisitor();
  return (
    <Empty
      icon="lock"
      as="h1"
      title="This page is not for your account"
      action={
        <ButtonLink data-testid="to-start-page" href={visitor ? homeOf(visitor) : '/'}>
          Go to your start page
        </ButtonLink>
      }
      className="py-24"
    >
      {visitor
        ? `You are signed in as ${visitor.name}, ${ROLE_NAMES[visitor.role].toLowerCase()}.`
        : 'You are not signed in.'}
    </Empty>
  );
}
