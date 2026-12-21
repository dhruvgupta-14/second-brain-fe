import { Link, useSearchParams } from 'react-router-dom';
import { useGet } from '@/api/hooks';
import { PageHeader } from '@/components/PageHeader';
import { Card, ErrorState, Skeleton, SectionTitle } from '@/components/ui/bits';
import { PeriodPicker } from '@/components/ui/PeriodPicker';
import { fmtDay, localDay } from '@/lib/dates';
import { validPeriod } from '@/lib/periods';
import { zone } from '@/lib/calendar';
import { Agenda } from './CalendarPage';

export function TimelinePage() {
  const [params, set] = useSearchParams();
  const date = validPeriod(params.get('date'), 'day') ? params.get('date') : localDay();
  const { data = [], isPending, error, refetch } = useGet('/calendar', { from: date, to: date, zone: zone() });
  const timed = data.filter((event) => event.time);
  const other = data.filter((event) => !event.time);
  return <div>
    <PageHeader title="Timeline" subtitle={fmtDay(date, 'long')} />
    <PeriodPicker label="Timeline date" value={date} onChange={(date) => set({ date }, { replace: true })} />
    {isPending ? <Skeleton className="h-64" /> : error ? <ErrorState error={error} onRetry={refetch} /> :
      <Card className="p-4">
        <SectionTitle action={<Link className="text-sm font-semibold text-accent-ink" to={'/calendar?date=' + date}>Calendar →</Link>}>
          {data.length} {data.length === 1 ? 'entry' : 'entries'}
        </SectionTitle>
        {other.length > 0 && <div className="mb-3 rounded-xl bg-sunken/50 px-2 py-1">
          <p className="px-2 pt-2 text-xs font-bold text-muted">All day or time unknown</p>
          <Agenda events={other} />
        </div>}
        {(timed.length > 0 || !data.length) && <Agenda events={timed} />}
        {timed.length > 0 && <p className="mt-4 text-xs text-muted">Times show when activities happened or were logged. Sleep uses wake time.</p>}
      </Card>}
  </div>;
}
