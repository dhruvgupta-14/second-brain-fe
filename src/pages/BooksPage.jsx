import { useState } from 'react';
import { Records, choice, name, notes } from '@/components/Records';
import { Select } from '@/components/ui/Field';
import { Progress } from '@/components/ui/bits';

const statuses = ['Want to read','Reading','Completed'];
const fields = [name('Book title'), { key: 'author', label: 'Author', optional: true },
  choice('status', 'Shelf', statuses),
  { key: 'pages', label: 'Total pages', type: 'number', min: 1, max: 100000, optional: true },
  { key: 'page', label: 'Current page', type: 'number', initial: 0, max: 100000 },
  { key: 'rating', label: 'Rating out of 5', type: 'number', optional: true, min: 1, max: 5 },
  { key: 'highlights', label: 'Highlights', type: 'long', max: 20000, optional: true }, notes];

export function BooksPage() {
  const [status, set] = useState('');
  return <Records path="/books" title="Books" singular="book" fields={fields} searchable
    tools={<Select aria-label="Shelf" className="mb-4" value={status} onChange={(e) => set(e.target.value)}>
      <option value="">All shelves</option>{statuses.map((s) => <option key={s}>{s}</option>)}</Select>}
    initial={{ status: status || statuses[0] }} filter={(r) => !status || r.status === status}
    saved={(r) => set(r.status)} empty="Start a reading list or track a book you’re reading."
    validate={(r) => r.status !== 'Completed' && r.pages && r.page > r.pages ? 'Check the current page.' : ''}
    prepare={(r) => r.status === 'Completed' && r.pages ? { ...r, page: r.pages } : r}>
    {(r) => <>
      <p className="text-sm text-muted">{[r.author, r.status, r.rating && '★ ' + r.rating + '/5'].filter(Boolean).join(' · ')}</p>
      <p>Page {r.page}{r.pages && ' of ' + r.pages}</p>
      {r.pages && <Progress label="Reading progress" value={100 * r.page / r.pages} />}
      {r.highlights && <details><summary className="cursor-pointer py-2 font-semibold">Highlights</summary>
        <p className="whitespace-pre-wrap">{r.highlights}</p></details>}
    </>}
  </Records>;
}
