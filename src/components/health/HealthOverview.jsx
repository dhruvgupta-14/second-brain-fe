import { Droplets, Dumbbell, Moon, Pill, Scale, Smartphone, Smile } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useGet } from '@/api/hooks';
import { fmtDay } from '@/lib/dates';
import { duration } from '@/lib/sleep';
import { Card, ErrorState, SectionTitle, Skeleton } from '../ui/bits';

export function HealthOverview({ today }) {
  const { data, error, refetch, isPending } = useGet('/health-overview', { today });
  if (isPending) return <Skeleton className="h-48" />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;
  const { water, sleep, workouts, weight, mood, screen, medicine, targets } = data;
  const items = [
    ['water', Droplets, 'Water', targets.water ? water / 1000 + ' / ' + targets.water / 1000 + ' L' : water + ' ml'],
    ['sleep', Moon, 'Sleep', sleep && duration(sleep)],
    ['weight', Scale, 'Weight', weight && weight.kg + ' kg', weight && weight.date !== today && fmtDay(weight.date)],
    ['workouts', Dumbbell, 'Workouts', workouts && duration(workouts)],
    ['mood', Smile, 'Mood', mood && mood + ' / 5'],
    ['screen', Smartphone, 'Screen time', screen && duration(screen), targets.screen && duration(targets.screen) + ' limit'],
    ['medicines', Pill, 'Medicines', medicine.total && medicine.taken + ' / ' + medicine.total + ' taken'],
  ];
  return <Card className="p-4">
    <SectionTitle>Today’s health</SectionTitle>
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 xl:grid-cols-7">
      {items.map(([path, Icon, name, value, detail]) =>
        <Link key={path} to={'/' + path + '?date=' + today}
          className="min-w-0 rounded-2xl bg-accent-soft px-2.5 py-3 text-accent-ink last:col-span-2 xl:last:col-span-1">
          <span className="flex flex-wrap items-center gap-1 text-xs"><Icon size={15} />{name}</span>
          <strong className="mt-1 block text-sm tabular-nums">{value || '—'}</strong>
          {detail && <span className="block text-xs">{detail}</span>}
        </Link>)}
    </div>
  </Card>;
}
