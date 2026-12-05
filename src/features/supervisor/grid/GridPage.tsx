import { useEffect, useMemo, useRef, useState } from 'react';
import { Activity } from 'lucide-react';
import type { AreaNode, BreadcrumbItem, GridNode, GridSnapshot, NodeId, NodeSearchResult } from '@/types';
import type { PageProps } from '@/App';
import { useDataQuery } from '@/hooks/useDataQuery';
import { MOBILE_QUERY, useMediaQuery } from '@/hooks/useMediaQuery';
import { useT } from '@/i18n/useT';
import { PageHeader } from '@/components/ui/Card';
import { QueryBoundary } from '@/components/ui/Feedback';
import { Segmented } from '@/components/ui/Form';
import { GraphCanvas } from './GraphCanvas';
import { GridBreadcrumbs, GridLegend, GridListView, GridStatsBar } from './GridPanels';
import { GridSearch } from './GridSearch';
import { HouseDrawer } from './HouseDrawer';

type ViewMode = 'graph' | 'list';

function pathTo(snapshot: GridSnapshot, nodeId: NodeId): BreadcrumbItem[] {
  const path: BreadcrumbItem[] = [];
  let cursor: GridNode | undefined = snapshot.nodes[nodeId];
  while (cursor !== undefined) {
    path.unshift({ nodeId: cursor.id, name: cursor.name, level: cursor.level });
    cursor = cursor.parentId === null ? undefined : snapshot.nodes[cursor.parentId];
  }
  return path;
}

/** Area to show for a requested node: the node itself, or a house's neighbourhood. */
function areaFor(snapshot: GridSnapshot, nodeId: NodeId | null): AreaNode | undefined {
  const node = nodeId === null ? undefined : snapshot.nodes[nodeId];
  if (node === undefined) return undefined;
  if (node.level !== 'house') return node;
  const parent = node.parentId === null ? undefined : snapshot.nodes[node.parentId];
  return parent !== undefined && parent.level !== 'house' ? parent : undefined;
}

export function GridPage({ navigate, focusParam }: PageProps & { readonly focusParam: string | null }) {
  const { t } = useT();
  const isMobile = useMediaQuery(MOBILE_QUERY);
  const snapshotQuery = useDataQuery('grid-snapshot', (s) => s.getGridSnapshot(), { refreshIntervalMs: 60_000 });
  const [focusId, setFocusId] = useState<NodeId | null>(null);
  const [view, setView] = useState<ViewMode>('graph');
  const [houseId, setHouseId] = useState<NodeId | null>(null);
  const appliedParam = useRef(false);
  const snapshot = snapshotQuery.data;

  // Apply a deep link (#/grid/<node>) once, when the snapshot is first available.
  useEffect(() => {
    if (snapshot === undefined || appliedParam.current) return;
    appliedParam.current = true;
    const target = focusParam === null ? undefined : snapshot.nodes[focusParam];
    if (target === undefined) return;
    const area = areaFor(snapshot, target.id);
    if (area !== undefined) setFocusId(area.id);
    if (target.level === 'house') setHouseId(target.id);
  }, [snapshot, focusParam]);

  const focus: AreaNode | undefined = useMemo(() => {
    if (snapshot === undefined) return undefined;
    return areaFor(snapshot, focusId) ?? areaFor(snapshot, snapshot.rootId);
  }, [snapshot, focusId]);

  const aggregate = useDataQuery(`aggregate:${focus?.id ?? ''}`, (s) => s.getAreaAggregate(focus?.id ?? ''), {
    enabled: focus !== undefined,
    refreshIntervalMs: 60_000,
  });

  const onSearch = (result: NodeSearchResult) => {
    if (snapshot === undefined) return;
    const area = areaFor(snapshot, result.nodeId);
    if (area !== undefined) setFocusId(area.id);
    setHouseId(result.level === 'house' ? result.nodeId : null);
  };

  const goUp = () => {
    if (focus?.parentId !== null && focus?.parentId !== undefined) setFocusId(focus.parentId);
  };

  return (
    <div className="space-y-4">
      <PageHeader title={t('grid.title')} description={t('grid.description')} />
      <QueryBoundary query={snapshotQuery} loadingLines={10}>
        {(snap) => focus === undefined ? null : (
          <div className="space-y-3">
            <GridStatsBar aggregate={aggregate.data} name={focus.level === 'country' ? t('grid.countryName') : focus.name} />
            <section className="relative isolate overflow-hidden rounded-2xl border border-line bg-surface shadow-card">
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,var(--surface-raised),transparent_68%)] opacity-70" />
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-b border-line/70 bg-surface/75 px-3 py-2.5 backdrop-blur-xl sm:px-4">
                <GridBreadcrumbs path={pathTo(snap, focus.id)} onSelect={setFocusId} />
                <GridSearch onSelect={onSearch} />
                <div className="flex items-center gap-2">
                  <span className="hidden items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-muted sm:inline-flex"><Activity className="size-3.5 text-tone-normal" aria-hidden="true" /> {t('grid.liveNetwork')}</span>
                  <Segmented ariaLabel={t('grid.viewMode')} value={view} onChange={setView} options={[{ value: 'graph', label: t('grid.viewGraph') }, { value: 'list', label: t('grid.viewList') }]} />
                </div>
              </div>
              <div className="relative">
                {view === 'graph' ? <GraphCanvas snapshot={snap} focus={focus} mode={isMobile ? 'stacked' : 'radial'} onDrill={setFocusId} onOpenHouse={setHouseId} onGoUp={goUp} selectedHouseId={houseId} /> : <GridListView focus={focus} snapshot={snap} onDrill={setFocusId} onOpenHouse={setHouseId} />}
                <div className="pointer-events-none absolute bottom-3 left-3 z-10 hidden max-w-[min(22rem,65%)] rounded-xl border border-line/70 bg-surface/85 px-3 py-2 text-[11px] text-ink-muted shadow-card backdrop-blur-lg sm:block"><span className="font-semibold uppercase tracking-wider text-ink">{t('grid.canvasCaption')}</span><span className="ml-2">{isMobile ? t('grid.helpMobile') : t('grid.helpDesktop')}</span></div>
                {focus.level === 'country' && <div className="absolute bottom-3 right-3 z-10 hidden rounded-xl border border-line/70 bg-surface/85 px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-ink-muted shadow-card backdrop-blur-lg md:block">{t('grid.governoratesCount', { count: focus.childIds.length })}</div>}
              </div>
              <div className="border-t border-line/70 bg-surface/80 px-3 py-3 backdrop-blur-lg sm:px-4"><GridLegend counts={focus.stateCounts} compact /></div>
            </section>
            <HouseDrawer snapshot={snap} houseId={houseId} onClose={() => setHouseId(null)} onOpenIncident={(incidentId) => navigate('incidents', incidentId)} />
          </div>
        )}
      </QueryBoundary>
    </div>
  );
}
