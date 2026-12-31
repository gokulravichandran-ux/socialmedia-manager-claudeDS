import {
  Avatar,
  BulbIcon,
  CalendarIcon,
  ChartColumnIcon,
  ChevronDownIcon,
  ClockIcon,
  CreditCardIcon,
  Cubes3Icon,
  Dropdown,
  FaceRobotIcon,
  FileTextIcon,
  GearIcon,
  HouseIcon,
  IconButton,
  LayoutSideContentLeftIcon,
  LifeRingIcon,
  MenuItem,
  NavItem,
  NavSection,
  PencilToSquareIcon,
  PictureIcon,
  PlugConnectionIcon,
  Sidebar,
  TrayIcon,
  VideoIcon,
  WorkspaceSwitcher,
} from '@gokulravichandran-ux/claude-ds';
import type { ReactNode } from 'react';
import styles from './AppShell.module.css';
import { notBuiltYet } from './notBuiltYet';
import { hrefTo, type Route } from '../routes';

/** A destination without a screen yet: the link stays visible and says so when pressed. */
function SoonItem({ icon, children }: { icon: ReactNode; children: string }) {
  return (
    <NavItem
      href="#"
      icon={icon}
      onClick={(event) => {
        event.preventDefault();
        notBuiltYet(children);
      }}
    >
      {children}
    </NavItem>
  );
}

export function AppSidebar({
  route,
  onCollapse,
  onNavigate,
}: {
  route: Route;
  onCollapse: () => void;
  onNavigate: () => void;
}) {
  return (
    <Sidebar
      className={styles.sidebar}
      header={
        <>
          <Avatar name="Acme Flow" initials="AF" color="accent" size="sm" />
          <span className={styles.appName}>Acme Flow</span>
          <ChevronDownIcon className={styles.appMenu} />
          <IconButton
            aria-label="Collapse sidebar"
            variant="ghost"
            size="sm"
            className={styles.push}
            icon={<LayoutSideContentLeftIcon />}
            onClick={onCollapse}
          />
        </>
      }
      workspace={
        <Dropdown
          trigger={<WorkspaceSwitcher title="Default" subtitle="1 workspace" />}
          aria-label="Workspaces"
          onAction={(id) => {
            if (id === 'new') notBuiltYet('Create workspace');
          }}
        >
          <MenuItem id="default">Default</MenuItem>
          <MenuItem id="new">Create workspace</MenuItem>
        </Dropdown>
      }
      footer={
        <NavSection label="Support">
          <SoonItem icon={<BulbIcon />}>Request a Feature</SoonItem>
          <SoonItem icon={<LifeRingIcon />}>Support Center</SoonItem>
        </NavSection>
      }
    >
      <SoonItem icon={<HouseIcon />}>Dashboard</SoonItem>
      <SoonItem icon={<CalendarIcon />}>Calendar</SoonItem>
      <NavItem
        href={hrefTo({ page: 'analytics' })}
        icon={<ChartColumnIcon />}
        isActive={route.page === 'analytics'}
        onClick={onNavigate}
      >
        Analytics
      </NavItem>
      <SoonItem icon={<TrayIcon />}>Inbox</SoonItem>
      <NavSection label="Workspace">
        <NavItem
          href={hrefTo({ page: 'members' })}
          icon={<Cubes3Icon />}
          isActive={route.page === 'members' || route.page === 'member'}
          onClick={onNavigate}
        >
          Organization
        </NavItem>
        <SoonItem icon={<PlugConnectionIcon />}>Connectors</SoonItem>
      </NavSection>
      <NavSection label="Publishing">
        <NavItem
          href={hrefTo({ page: 'create-post' })}
          icon={<PencilToSquareIcon />}
          isActive={route.page === 'create-post'}
          onClick={onNavigate}
        >
          Create Post
        </NavItem>
        <SoonItem icon={<ClockIcon />}>Bulk Schedule</SoonItem>
        <SoonItem icon={<FileTextIcon />}>My Posts</SoonItem>
      </NavSection>
      <NavSection label="AI Tools">
        <SoonItem icon={<PictureIcon />}>AI Image Studio</SoonItem>
        <SoonItem icon={<VideoIcon />}>AI Video Studio</SoonItem>
      </NavSection>
      <NavSection label="Manage">
        <SoonItem icon={<GearIcon />}>Settings</SoonItem>
        <SoonItem icon={<FaceRobotIcon />}>API & AI Agents</SoonItem>
        <SoonItem icon={<CreditCardIcon />}>Billing</SoonItem>
      </NavSection>
    </Sidebar>
  );
}
