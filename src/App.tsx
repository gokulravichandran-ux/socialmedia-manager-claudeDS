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
import { CreatePost } from './pages/create-post/CreatePost';
import { usePost } from './pages/create-post/usePost';
import { MemberDetail } from './pages/members/MemberDetail';
import { Members } from './pages/members/Members';
import { useMembers } from './pages/members/useMembers';
import { goTo, hrefTo, useRoute } from './routes';

export function App() {
  const route = useRoute();
  const store = useMembers();
  // Kept here, so a post in progress survives moving to another page and back.
  const post = usePost();
  const member = route.page === 'member' ? store.members.find((m) => m.id === route.id) : undefined;

  const titles = { analytics: 'Analytics', members: 'Members', 'create-post': 'Create post' };
  const title = route.page === 'member' ? (member?.name ?? 'Member') : titles[route.page];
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
  if (route.page === 'create-post') trail.push(later('Publishing'));
  if (route.page === 'members' || route.page === 'member') trail.push(later('Organization'));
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
      {route.page === 'create-post' ? <CreatePost store={post} /> : null}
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
