import { useEffect, useState } from 'react';

/*
 * Pages live in the address after "#", so links, Back and reload work on any static host.
 * Use `hrefTo` for links and `goTo` after an action.
 */
export type Route =
  { page: 'analytics' } | { page: 'members' } | { page: 'member'; id: string } | { page: 'create-post' };

const MEMBER = 'member-';

export const hrefTo = (route: Route) => `#${route.page === 'member' ? MEMBER + route.id : route.page}`;

export const goTo = (route: Route) => {
  window.location.hash = hrefTo(route);
};

function readRoute(): Route {
  const name = window.location.hash.slice(1);
  if (name.startsWith(MEMBER)) return { page: 'member', id: name.slice(MEMBER.length) };
  if (name === 'members' || name === 'create-post') return { page: name };
  return { page: 'analytics' };
}

export function useRoute(): Route {
  const [route, setRoute] = useState(readRoute);
  useEffect(() => {
    const onHashChange = () => {
      setRoute(readRoute());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);
  return route;
}
