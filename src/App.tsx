import {
  Breadcrumbs,
  BreadcrumbsItem,
  Button,
  Card,
  EmptyState,
  HouseIcon,
  PersonIcon,
} from '@gokulravichandran-ux/claude-ds';
import { useEffect } from 'react';
import { AppShell } from './layout/AppShell';
import { notBuiltYet } from './layout/notBuiltYet';
import { Analytics } from './pages/Analytics';
import { MemberDetail } from './pages/members/MemberDetail';
import { Members } from './pages/members/Members';
import { useMembers } from './pages/members/useMembers';
import { goTo, hrefTo, useRoute } from './routes';

export function App() {
  const route = useRoute();
  const store = useMembers();
  const member = route.page === 'member' ? store.members.find((m) => m.id === route.id) : undefined;

  const title =
    route.page === 'analytics'
      ? 'Analytics'
      : route.page === 'members'
        ? 'Members'
        : (member?.name ?? 'Member');
  useEffect(() => {
    document.title = `${title} · Acme Flow`;
  }, [title]);

  const later = (name: string) => (
    <BreadcrumbsItem
      key={name}
      href="#"
      icon={name === 'Dashboard' ? <HouseIcon /> : undefined}
      onClick={(event) => {
        event.preventDefault();
        notBuiltYet(name);
      }}
    >
      {name}
    </BreadcrumbsItem>
  );
  const trail = [later('Dashboard')];
  if (route.page !== 'analytics') trail.push(later('Organization'));
  if (route.page === 'member') {
    trail.push(
      <BreadcrumbsItem key="members" href={hrefTo({ page: 'members' })}>
        Members
      </BreadcrumbsItem>,
    );
  }
  trail.push(<BreadcrumbsItem key="current">{title}</BreadcrumbsItem>);

  return (
    <AppShell route={route} breadcrumbs={<Breadcrumbs>{trail}</Breadcrumbs>}>
      {route.page === 'analytics' ? <Analytics /> : null}
      {route.page === 'members' ? <Members store={store} /> : null}
      {member ? <MemberDetail key={member.id} member={member} store={store} /> : null}
      {route.page === 'member' && !member ? (
        <Card>
          <EmptyState
            size="lg"
            headingLevel={2}
            icon={<PersonIcon />}
            title="This member isn’t here"
            description="They may have been removed, or the page was reloaded after inviting them."
            action={<Button onClick={() => goTo({ page: 'members' })}>See all members</Button>}
          />
        </Card>
      ) : null}
    </AppShell>
  );
}
