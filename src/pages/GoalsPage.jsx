import { CalendarDays, CornerDownRight, Plus, Target } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { useGet } from '@/api/hooks';
import { useEditors } from '@/components/editors/EditorsProvider';
import { PageHeader } from '@/components/PageHeader';
import { useAreas } from '@/components/pickers';
import { Button } from '@/components/ui/Button';
import { Card, Empty, ErrorState, Progress, Skeleton } from '@/components/ui/bits';
import { Segmented } from '@/components/ui/Field';
import { localDay, relativeDay } from '@/lib/dates';
import { GOAL_STATUS, STATUS_COLOR } from '@/lib/labels';

const FILTERS = {
  active: { label: 'Active', status: 'NOT_STARTED,IN_PROGRESS' },
  paused: { label: 'Paused', status: 'PAUSED' },
  done: { label: 'Done', status: 'COMPLETED,ABANDONED' },
  archived: { label: 'Archived', archived: 'true' },
};

export function GoalsPage() {
  const [params, setParams] = useSearchParams();
  const filter = FILTERS[params.get('show')] ? params.get('show') : 'active';
  const f = FILTERS[filter];
  const { data = [], isPending, error, refetch } = useGet('/goals', { status: f.status, archived: f.archived ?? 'false' });
  const { data: areas = [] } = useAreas();
  const editors = useEditors();
  const areaName = Object.fromEntries(areas.map((a) => [a.id, a.name]));
  const titleOf = Object.fromEntries(data.map((g) => [g.id, g.title]));

  // Group by life area, in the areas' own order.
  const groups = [...areas.map((a) => ({ id: a.id, name: a.name })), { id: null, name: 'No area' }]
    .map((a) => ({ ...a, goals: data.filter((g) => (g.lifeAreaId ?? null) === a.id) }))
    .filter((g) => g.goals.length);

  return (
    <div>
      <PageHeader
        title="Goals"
        subtitle="Where you’re heading, and why."
        actions={
          <Button onClick={() => editors.goal()} className="hidden sm:inline-flex">
            <Plus className="h-4 w-4" /> New goal
          </Button>
        }
      />
      <Segmented
        className="mb-5 max-w-md"
        size="sm"
        value={filter}
        onChange={(v) => setParams(v === 'active' ? {} : { show: v }, { replace: true })}
        options={Object.entries(FILTERS).map(([value, o]) => ({ value, label: o.label }))}
      />
      {error && <ErrorState error={error} onRetry={refetch} />}
      {isPending ? (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
      ) : data.length === 0 ? (
        <Empty
          icon={Target}
          title={filter === 'active' ? 'No active goals' : `No ${f.label.toLowerCase()} goals`}
          action={filter === 'active' && <Button onClick={() => editors.goal()}><Plus className="h-4 w-4" /> Set a goal</Button>}
        >
          {filter === 'active' && 'What would you like to be true a few months from now?'}
        </Empty>
      ) : (
        <div className="space-y-6">
          {groups.map((grp) => (
            <section key={grp.id ?? 'none'}>
              <h2 className="mb-2.5 px-1 font-sans text-[13px] font-bold tracking-wide text-muted uppercase">{grp.name}</h2>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {grp.goals.map((g) => (
                  <GoalCard key={g.id} goal={g} parentTitle={titleOf[g.parentGoalId]} areaName={areaName[g.lifeAreaId]} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
      <Button onClick={() => editors.goal()} variant="secondary" className="mt-6 w-full sm:hidden">
        <Plus className="h-4 w-4" /> New goal
      </Button>
    </div>
  );
}

export function GoalCard({ goal: g, parentTitle }) {
  const today = localDay();
  const late = g.targetDate && g.targetDate < today && !['COMPLETED', 'ABANDONED'].includes(g.status);
  return (
    <Link to={`/goals/${g.id}`} className="block">
      <Card className="h-full p-4 transition hover:-translate-y-0.5 hover:shadow-lg">
        {parentTitle && (
          <p className="mb-1 flex items-center gap-1 truncate text-[12px] text-muted">
            <CornerDownRight className="h-3 w-3" /> {parentTitle}
          </p>
        )}
        <div className="flex items-start gap-2">
          <p className="min-w-0 flex-1 text-[16px] leading-snug font-bold">{g.title}</p>
          <span className="shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold" style={{ color: STATUS_COLOR[g.status], background: 'var(--sunken)' }}>
            {GOAL_STATUS[g.status]}
          </span>
        </div>
        <div className="mt-3 flex items-center gap-3">
          <Progress value={g.progress} className="flex-1" color={g.status === 'COMPLETED' ? 'var(--good)' : undefined} />
          <span className="w-10 text-right text-[13px] font-bold tabular-nums">{g.progress}%</span>
        </div>
        <div className="mt-2 flex flex-wrap gap-x-3 text-[12px] text-muted">
          {g.targetValue != null && (
            <span>
              {g.currentValue ?? g.startValue ?? 0} / {g.targetValue} {g.unit}
            </span>
          )}
          {g.targetDate && (
            <span className={late ? 'font-semibold text-bad' : ''}>
              <CalendarDays className="mr-1 inline h-3 w-3 align-[-1px]" />
              {relativeDay(g.targetDate, today)}
            </span>
          )}
        </div>
      </Card>
    </Link>
  );
}
