import {
  ArrowDownToLineIcon,
  ArrowsRotateRightIcon,
  BarChart,
  Breadcrumbs,
  BreadcrumbsItem,
  Button,
  Card,
  ChartCard,
  ChartLegend,
  ChartLegendItem,
  ChevronLeftIcon,
  ChevronRightIcon,
  Chip,
  DonutChart,
  EmptyState,
  EyeIcon,
  FileIcon,
  FileTextIcon,
  HeartIcon,
  HouseIcon,
  Icon,
  IconButton,
  ListBoxItem,
  PersonsIcon,
  PlugConnectionIcon,
  Select,
  StatCard,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  Tag,
  TagGroup,
  toast,
} from '@gokulravichandran-ux/claude-ds';
import { useState } from 'react';
import {
  MAX_PERIODS_BACK,
  formatCount,
  formatShort,
  getImpressions,
  getOverview,
  periodDates,
  periods,
  platforms,
  ranges,
  toCsv,
  type PeriodId,
  type RangeId,
} from '../data/analytics';
import { AppShell } from '../layout/AppShell';
import { notBuiltYet } from '../layout/notBuiltYet';
import styles from './Analytics.module.css';

function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/csv' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

/** Figma: Dashboard section, "Analytics / Desktop" (5:3538) and "Analytics / Desktop (Dark)" (5:3579). */
export function Analytics() {
  const [platformId, setPlatformId] = useState('all');
  const [period, setPeriod] = useState<PeriodId>('30d');
  const [back, setBack] = useState(0);
  // Twelve month names don't fit under the bars on a phone.
  const [range, setRange] = useState<RangeId>(() =>
    matchMedia('(max-width: 639px)').matches ? '6m' : '12m',
  );
  const [isSyncing, setSyncing] = useState(false);

  const platform = platforms.find((p) => p.id === platformId)!;
  const overview = platform.share ? getOverview(period, back, platform.share) : null;
  const impressions = platform.share ? getImpressions(range, platform.share) : null;
  const dates = periodDates(period, back);

  const sync = () => {
    setSyncing(true);
    setTimeout(() => {
      setSyncing(false);
      toast({ status: 'success', title: 'Sync complete', description: 'The sample data is up to date.' });
    }, 1200);
  };

  const showNext = () => {
    if (back > 0) setBack(back - 1);
    else toast({ title: 'This is the latest period' });
  };

  const showPrevious = () => {
    if (back < MAX_PERIODS_BACK) setBack(back + 1);
    else toast({ title: 'This is the earliest period' });
  };

  const exportCsv = () => {
    if (!overview || !impressions) {
      toast({ title: 'Nothing to export', description: `${platform.label} isn’t connected.` });
    } else if (import.meta.env.VITE_PREVIEW) {
      toast({ title: 'Export is off in this preview', description: 'It downloads a CSV in the real app.' });
    } else {
      download(`analytics-${platform.id}-${period}.csv`, toCsv(platform, dates, overview, impressions));
      toast({ status: 'success', title: 'Analytics exported' });
    }
  };

  return (
    <AppShell
      breadcrumbs={
        <Breadcrumbs>
          <BreadcrumbsItem
            href="#"
            icon={<HouseIcon />}
            onClick={(event) => {
              event.preventDefault();
              notBuiltYet('Dashboard');
            }}
          >
            Dashboard
          </BreadcrumbsItem>
          <BreadcrumbsItem>Analytics</BreadcrumbsItem>
        </Breadcrumbs>
      }
    >
      <Tabs defaultSelectedKey="overview" className={styles.page}>
        <div className={styles.titleRow}>
          <div className={styles.titleGroup}>
            <h1 className={styles.title}>Analytics</h1>
            <TabList aria-label="Analytics views">
              <Tab id="overview">Overview</Tab>
              <Tab id="posts">Posts</Tab>
            </TabList>
          </div>
          <div className={styles.controls}>
            <IconButton
              aria-label="Previous period"
              variant="tertiary"
              icon={<ChevronLeftIcon />}
              onClick={showPrevious}
            />
            <Select
              aria-label="Period"
              className={styles.period}
              selectedKey={period}
              onSelectionChange={(key) => {
                setPeriod(key as PeriodId);
                setBack(0);
              }}
            >
              {periods.map((p) => (
                <ListBoxItem key={p.id} id={p.id}>
                  {p.id === period && back > 0 ? dates : p.label}
                </ListBoxItem>
              ))}
            </Select>
            <IconButton
              aria-label="Next period"
              variant="tertiary"
              icon={<ChevronRightIcon />}
              onClick={showNext}
            />
            <IconButton
              aria-label="Export as CSV"
              variant="tertiary"
              icon={<ArrowDownToLineIcon />}
              onClick={exportCsv}
            />
            <Button iconStart={<ArrowsRotateRightIcon />} isPending={isSyncing} onClick={sync}>
              Sync
            </Button>
          </div>
        </div>

        <TabPanel id="overview" className={styles.overview}>
          <TagGroup
            aria-label="Platforms"
            size="lg"
            variant="surface"
            selectedKeys={[platformId]}
            onSelectionChange={([key]) => setPlatformId(key ?? 'all')}
          >
            {platforms.map((p) => (
              <Tag key={p.id} id={p.id} icon={p.icon ? <Icon name={p.icon} size={12} /> : undefined}>
                {p.label}
              </Tag>
            ))}
          </TagGroup>

          {overview && impressions ? (
            <>
              <div className={styles.stats}>
                <StatCard title="Followers" icon={<PersonsIcon />} trend="up" {...overview.stats.followers} />
                <StatCard title="Impressions" icon={<EyeIcon />} trend="up" {...overview.stats.impressions} />
                <StatCard
                  title="Engagement rate"
                  icon={<HeartIcon />}
                  trend="up"
                  {...overview.stats.engagement}
                />
                <StatCard title="Posts published" icon={<FileIcon />} trend="up" {...overview.stats.posts} />
              </div>

              <div className={styles.charts}>
                <ChartCard
                  title="Impressions over time"
                  description={
                    platform.id === 'all'
                      ? 'Monthly impressions across all 7 accounts'
                      : `Monthly impressions on ${platform.label}`
                  }
                  action={
                    <Select
                      aria-label="Chart range"
                      variant="secondary"
                      className={styles.range}
                      selectedKey={range}
                      onSelectionChange={(key) => setRange(key as RangeId)}
                    >
                      {ranges.map((r) => (
                        <ListBoxItem key={r.id} id={r.id}>
                          {r.label}
                        </ListBoxItem>
                      ))}
                    </Select>
                  }
                  summary={{
                    label: 'Avg. per month',
                    value: impressions.average,
                    context: `/ ${impressions.current} this month`,
                    delta: (
                      <Chip color="success" variant="soft">
                        {impressions.delta}
                      </Chip>
                    ),
                  }}
                >
                  <BarChart
                    aria-label="Monthly impressions"
                    className={styles.bars}
                    data={impressions.bars}
                    formatValue={formatShort}
                    describe={(bar, value) => {
                      const year = impressions.bars.find((b) => b.label === bar.label)?.year;
                      return `${bar.label} ${year} · ${value} impressions`;
                    }}
                  />
                </ChartCard>

                <ChartCard title="Engagement breakdown" description="How people interact with your posts">
                  <div className={styles.donut}>
                    <DonutChart
                      aria-label="Engagement by type"
                      data={overview.breakdown}
                      centerLabel="Total engagements"
                      centerValue={formatCount(overview.engagements)}
                    />
                  </div>
                  <ChartLegend aria-label="Engagement by type">
                    {overview.breakdown.map((item) => (
                      <ChartLegendItem key={item.label} color={item.color} value={formatCount(item.value)}>
                        {item.label}
                      </ChartLegendItem>
                    ))}
                  </ChartLegend>
                </ChartCard>
              </div>
            </>
          ) : (
            <Card>
              <EmptyState
                size="lg"
                headingLevel={2}
                icon={<PlugConnectionIcon />}
                title={`${platform.label} isn’t connected`}
                description="Connect an account to see its analytics here."
                action={<Button onClick={() => notBuiltYet('Connectors')}>Connect account</Button>}
              />
            </Card>
          )}
        </TabPanel>

        <TabPanel id="posts">
          <Card>
            <EmptyState
              size="lg"
              headingLevel={2}
              icon={<FileTextIcon />}
              title="Post analytics are on the way"
              description="This view hasn’t been designed yet."
            />
          </Card>
        </TabPanel>
      </Tabs>
    </AppShell>
  );
}
