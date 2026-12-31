import {
  BellIcon,
  Dropdown,
  IconButton,
  LayoutSideContentLeftIcon,
  MenuItem,
  MoonIcon,
  PersonIcon,
  SunIcon,
  ThunderboltIcon,
  ToastProvider,
} from '@gokulravichandran-ux/claude-ds';
import { type ReactNode, useEffect, useState } from 'react';
import styles from './AppShell.module.css';
import { AppSidebar } from './AppSidebar';
import { notBuiltYet } from './notBuiltYet';
import { useTheme } from './useTheme';
import type { Route } from '../routes';

const isNarrow = () => matchMedia('(max-width: 1023px)').matches;

/** Sidebar and top bar, shared by every screen. */
export function AppShell({
  route,
  breadcrumbs,
  children,
}: {
  route: Route;
  breadcrumbs: ReactNode;
  children: ReactNode;
}) {
  const [isSidebarOpen, setSidebarOpen] = useState(() => !isNarrow());
  const [theme, setTheme] = useTheme();

  useEffect(() => {
    if (!isSidebarOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isNarrow() && !event.defaultPrevented) setSidebarOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isSidebarOpen]);

  return (
    <div className={styles.shell}>
      {isSidebarOpen ? (
        <>
          <AppSidebar
            route={route}
            onCollapse={() => setSidebarOpen(false)}
            onNavigate={() => {
              if (isNarrow()) setSidebarOpen(false);
            }}
          />
          <div className={styles.backdrop} aria-hidden="true" onClick={() => setSidebarOpen(false)} />
        </>
      ) : null}
      <main className={styles.main}>
        <div className={styles.topBar}>
          {isSidebarOpen ? null : (
            <IconButton
              aria-label="Open sidebar"
              variant="ghost"
              icon={<LayoutSideContentLeftIcon />}
              onClick={() => setSidebarOpen(true)}
            />
          )}
          <div className={styles.breadcrumbs}>{breadcrumbs}</div>
          <IconButton
            aria-label="Quick actions"
            variant="ghost"
            className={styles.push}
            icon={<ThunderboltIcon />}
            onClick={() => notBuiltYet('Quick actions')}
          />
          <IconButton
            aria-label="Notifications"
            variant="ghost"
            icon={<BellIcon />}
            onClick={() => notBuiltYet('Notifications')}
          />
          <Dropdown
            trigger={<IconButton aria-label="Account" variant="tertiary" size="lg" icon={<PersonIcon />} />}
            onAction={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          >
            <MenuItem id="theme" icon={theme === 'dark' ? <SunIcon /> : <MoonIcon />}>
              {theme === 'dark' ? 'Light mode' : 'Dark mode'}
            </MenuItem>
          </Dropdown>
        </div>
        {children}
      </main>
      <ToastProvider placement="bottom-end" />
    </div>
  );
}
