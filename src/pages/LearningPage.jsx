import { Records, History, name, dated, notes } from '@/components/Records';
import { Progress, Card } from '@/components/ui/bits';
import { duration } from '@/lib/sleep';

const fields = [name('Course'),
  { key: 'modules', label: 'Module', fields: [name('Module title'), { key: 'done', type: 'check', label: 'Completed' }] },
  { key: 'resources', label: 'Resource', fields: [name('Resource title'), { key: 'url', label: 'URL', type: 'url', max: 2000 }] },
  { key: 'sessions', label: 'Study session', fields: [dated, { key: 'minutes', label: 'Minutes', type: 'number', min: 1, max: 1440 },
    { key: 'topic', label: 'Topic', optional: true }] }, notes];
const total = (rows) => duration(rows.reduce((n, s) => n + s.minutes, 0));
const done = (r) => r.modules.filter((m) => m.done).length;

export function LearningPage() {
  return <Records path="/learning" title="Learning" singular="course" fields={fields} searchable
    empty="Start a course and add modules, resources or study sessions."
    summary={(rows) => !!rows.length && <Card className="p-4 font-semibold">{total(rows.flatMap((r) => r.sessions))} studied · {rows.filter((r) => r.modules.length && done(r) === r.modules.length).length} courses completed</Card>}>
    {(r) => <>
      <p>{total(r.sessions)} · {done(r)} of {r.modules.length} modules complete</p>
      {!!r.modules.length && <Progress label={r.title} value={100 * done(r) / r.modules.length} />}
      <History label="Modules" rows={r.modules}>{(m) => <span>{m.done ? '✓' : '○'} {m.title}</span>}</History>
      {r.resources.map((link, i) => <a key={i} href={link.url} target="_blank" rel="noopener noreferrer" className="block py-2 text-accent-ink underline">{link.title} ↗</a>)}
      <History label="Study sessions" rows={r.sessions}>{(s) => <span>{duration(s.minutes)} · {s.topic}</span>}</History>
    </>}
  </Records>;
}
