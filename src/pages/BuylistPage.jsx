import { Ban, CalendarDays, Check, ExternalLink, Plus, ShoppingCart, Target, Undo2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { api, errorText } from '@/api/client';
import { useAction, useGet } from '@/api/hooks';
import { useEditors } from '@/components/editors/EditorsProvider';
import { PageHeader } from '@/components/PageHeader';
import { Button, IconButton } from '@/components/ui/Button';
import { Card, Chip, Empty, ErrorState, Skeleton } from '@/components/ui/bits';
import { Segmented } from '@/components/ui/Field';
import { cn } from '@/lib/cn';
import { localDay, relativeDay, timeAgo } from '@/lib/dates';
import { BUY_KIND, BUY_KIND_ORDER, hostOf, money, PRIORITY_COLOR } from '@/lib/labels';
import { useEditParam } from '@/lib/useEditParam';

const PRIORITY_RANK = { HIGH: 0, MEDIUM: 1, LOW: 2 };

const TABS = {
  WANT: { label: 'Want', icon: ShoppingCart, empty: ['Nothing on your list', 'Add the things, services and trips you’re thinking about, with a rough price and why you want them.'] },
  BOUGHT: { label: 'Bought', icon: Check, empty: ['Nothing bought yet', 'Things you mark as bought will collect here.'] },
  DROPPED: { label: 'Dropped', icon: Ban, empty: ['Nothing dropped', 'Things you decide against end up here, so you remember why.'] },
};

export function BuylistPage() {
  const [tab, setTab] = useState('WANT');
  const [kind, setKind] = useState('');
  const editors = useEditors();
  useEditParam('buylist', editors.buy);

  const { data = [], isPending, error, refetch } = useGet('/buylist', { status: tab });
  const visible = kind ? data.filter((d) => d.kind === kind) : data;
  const sorted =
    tab === 'WANT'
      ? [...visible].sort((a, b) => (PRIORITY_RANK[a.priority] ?? 1) - (PRIORITY_RANK[b.priority] ?? 1))
      : visible;

  return (
    <div>
      <PageHeader
        title="Buylist"
        subtitle="Things, services and trips you want — what they cost and why."
        actions={
          <Button onClick={() => editors.buy()} className="hidden sm:inline-flex">
            <Plus className="h-4 w-4" /> Add
          </Button>
        }
      />
      <Segmented
        className="mb-4 max-w-sm"
        value={tab}
        onChange={(v) => (setTab(v), setKind(''))}
        options={Object.entries(TABS).map(([value, t]) => ({ value, label: t.label, icon: t.icon }))}
      />

      {isPending ? (
        <Skeleton className="h-72" />
      ) : error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : (
        <div className="space-y-4">
          {data.length > 0 && (
            <>
              <Summary tab={tab} items={visible} />
              <div className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
                <Chip active={!kind} onClick={() => setKind('')} count={data.length}>
                  All
                </Chip>
                {BUY_KIND_ORDER.map((k) => {
                  const n = data.filter((d) => d.kind === k).length;
                  if (!n) return null;
                  return (
                    <Chip key={k} active={kind === k} onClick={() => setKind(kind === k ? '' : k)} icon={BUY_KIND[k].icon} color={BUY_KIND[k].color} count={n}>
                      {BUY_KIND[k].plural}
                    </Chip>
                  );
                })}
              </div>
            </>
          )}

          {sorted.length === 0 ? (
            <Empty
              icon={TABS[tab].icon}
              title={TABS[tab].empty[0]}
              action={
                tab === 'WANT' && (
                  <Button variant="soft" onClick={() => editors.buy()}>
                    <Plus className="h-4 w-4" /> Add something
                  </Button>
                )
              }
            >
              {TABS[tab].empty[1]}
            </Empty>
          ) : (
            <Card className="p-2 sm:p-3">
              {sorted.map((item) => (
                <BuyRow key={item.id} item={item} />
              ))}
            </Card>
          )}
        </div>
      )}
    </div>
  );
}

/** "12 things · about ₹1,84,000" for the list; "Spent ₹…" for what's bought. */
function Summary({ tab, items }) {
  if (tab === 'DROPPED' || items.length === 0) return null;
  const count = `${items.length} ${items.length === 1 ? 'thing' : 'things'}`;

  if (tab === 'BOUGHT') {
    const spent = items.reduce((sum, i) => sum + (i.actualPrice ?? i.approxPrice ?? 0), 0);
    return (
      <Stat label="Spent" value={money(spent)}>
        {count}
      </Stat>
    );
  }

  const priced = items.filter((i) => i.approxPrice != null);
  const total = priced.reduce((sum, i) => sum + i.approxPrice, 0);
  const highTotal = priced.filter((i) => i.priority === 'HIGH').reduce((sum, i) => sum + i.approxPrice, 0);
  const unpriced = items.length - priced.length;
  return (
    <Stat label="About" value={priced.length ? money(total) : '—'}>
      {count}
      {highTotal > 0 && highTotal !== total && <> · {money(highTotal)} high priority</>}
      {unpriced > 0 && <> · {unpriced} without a price</>}
    </Stat>
  );
}

function Stat({ label, value, children }) {
  return (
    <Card className="flex flex-wrap items-baseline gap-x-3 gap-y-1 px-5 py-4">
      <span className="text-[13px] font-semibold tracking-wide text-muted uppercase">{label}</span>
      <span className="font-display text-[28px] leading-none font-semibold tabular-nums">{value}</span>
      <span className="text-[13px] text-muted">{children}</span>
    </Card>
  );
}

/** "by tomorrow", "by Fri", "by 12 Mar"; once passed: "Was due yesterday" / "Was due 3 days ago". */
function buyByText(day, today, overdue) {
  const rel = relativeDay(day, today);
  const soft = /^(Today|Tomorrow|Yesterday)$/.test(rel) || / ago$/.test(rel) ? rel.toLowerCase() : rel;
  return overdue ? `Was due ${soft}` : `by ${soft}`;
}

function BuyRow({ item }) {
  const editors = useEditors();
  const k = BUY_KIND[item.kind] ?? BUY_KIND.OTHER;
  const today = localDay();
  const overdue = item.status === 'WANT' && item.targetDate && item.targetDate < today;

  const setStatus = useAction('/buylist', (status) => api(`/buylist/${item.id}`, { method: 'PATCH', body: { status } }));
  // mutateAsync, not mutate(…, { onSuccess }): the row leaves this tab as soon as the list refreshes,
  // and per-call callbacks are dropped once the component unmounts.
  const change = (status, done) =>
    setStatus
      .mutateAsync(status)
      .then(done)
      .catch((err) => toast.error(errorText(err)));
  const markBought = () =>
    change('BOUGHT', (updated) =>
      toast.success('Marked as bought', {
        description: item.title,
        action: { label: 'Add price paid', onClick: () => editors.buy(updated) },
      }),
    );
  const moveBack = () => change('WANT', () => toast('Back on your list', { description: item.title }));

  const diff = item.status === 'BOUGHT' && item.actualPrice != null && item.approxPrice != null ? item.actualPrice - item.approxPrice : null;

  return (
    <div className="flex items-start gap-3 rounded-2xl px-2 py-3 transition hover:bg-sunken/70">
      <span className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-xl" style={{ background: `${k.color}1f`, color: k.color }} title={k.label}>
        <k.icon className="h-5 w-5" />
      </span>

      <button type="button" onClick={() => editors.buy(item)} className="min-w-0 flex-1 text-left">
        <div className="flex items-baseline gap-2">
          <p className={cn('min-w-0 flex-1 text-[15px] leading-snug font-semibold', item.status === 'DROPPED' && 'text-muted line-through decoration-muted/60')}>
            {item.status === 'WANT' && item.priority === 'HIGH' && (
              <span className="mr-1.5 inline-block h-2 w-2 rounded-full align-middle" style={{ background: PRIORITY_COLOR.HIGH }} aria-label="High priority" />
            )}
            {item.title}
          </p>
          <PriceTag item={item} />
        </div>
        {item.why && <p className="mt-0.5 line-clamp-2 text-[13px] text-muted">{item.why}</p>}
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[12px] text-muted">
          {item.status === 'WANT' && item.targetDate && (
            <span className={cn('inline-flex items-center gap-1', overdue && 'font-semibold text-bad')}>
              <CalendarDays className="h-3 w-3" /> {buyByText(item.targetDate, today, overdue)}
            </span>
          )}
          {item.status === 'BOUGHT' && item.boughtAt && <span>Bought {timeAgo(item.boughtAt)}</span>}
          {diff != null && diff !== 0 && (
            <span className={diff > 0 ? 'text-bad' : 'text-good'}>
              {money(Math.abs(diff))} {diff > 0 ? 'over' : 'under'} estimate
            </span>
          )}
          {item.goalTitle && (
            <span className="inline-flex min-w-0 items-center gap-1">
              <Target className="h-3 w-3 shrink-0" /> <span className="truncate">{item.goalTitle}</span>
            </span>
          )}
          {!item.goalTitle && item.areaName && <span className="truncate">{item.areaName}</span>}
        </div>
      </button>

      <div className="flex shrink-0 items-center gap-0.5">
        {item.url && (
          <a
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            title={hostOf(item.url)}
            aria-label={`Open ${hostOf(item.url)}`}
            className="grid h-8 w-8 place-items-center rounded-lg text-muted transition hover:bg-sunken hover:text-ink"
          >
            <ExternalLink className="h-4 w-4" />
          </a>
        )}
        {item.status === 'WANT' ? (
          <Button size="sm" variant="soft" onClick={markBought} loading={setStatus.isPending}>
            <Check className="h-4 w-4" /> <span className="hidden sm:inline">Bought</span>
          </Button>
        ) : (
          <IconButton size="iconSm" label="Move back to list" icon={Undo2} onClick={moveBack} disabled={setStatus.isPending} />
        )}
      </div>
    </div>
  );
}

function PriceTag({ item }) {
  const value = item.status === 'BOUGHT' ? (item.actualPrice ?? item.approxPrice) : item.approxPrice;
  if (value == null) return null;
  const estimate = item.status !== 'BOUGHT' || item.actualPrice == null;
  return (
    <span className="shrink-0 text-[14px] font-semibold tabular-nums">
      {estimate && <span className="font-normal text-muted">~</span>}
      {money(value)}
    </span>
  );
}
