import { Button } from './ui/Button';
import { Card } from './ui/bits';
import { Stat, StatGrid } from './TrackerStats';
import { highlights, yearCSV } from '@/lib/yearReview';
import { fmtDay } from '@/lib/dates';

export function YearReview({ current, previous }) {
  const { active, longest, busiest, topMonth } = highlights(current.days);
  const year = current.from.slice(0,4);
  const download = () => {
    const url = URL.createObjectURL(new Blob([yearCSV(current, previous)], { type:'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'second-brain-' + year + '.csv';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  };
  return <Card className="space-y-3 p-4">
    <h2 className="text-2xl">{year} in review</h2>
    <p className="text-sm text-muted">Through {fmtDay(current.to)} · Goals reached {current.totals.goals} · Terms learned {current.totals.terms}</p>
    <StatGrid>
      <Stat label="Active days" value={active} />
      <Stat label="Longest streak" value={longest + (longest === 1 ? ' day' : ' days')} />
      <Stat label="Daily task record" value={busiest?.tasks || 0} detail={busiest && fmtDay(busiest.date)} />
      <Stat label="Top task month" value={topMonth ? fmtDay(topMonth + '-01','monthYear') : '—'} />
    </StatGrid>
    <Button variant="soft" onClick={download}>Download annual CSV</Button>
  </Card>;
}
