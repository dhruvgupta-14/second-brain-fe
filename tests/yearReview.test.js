import test from 'node:test';
import assert from 'node:assert/strict';
import { highlights, yearCSV } from '../src/lib/yearReview.js';

test('reports streaks across months and excludes entry text from exports', () => {
  const days = ['2024-02-28','2024-02-29','2024-03-01','2024-03-02'].map((date,i) =>
    ({ date, tasks:[1,3,2,0][i], terms:0, goals:0, saved:0, habits:0, journal:0, watched:0, title:'Private' }));
  assert.deepEqual(highlights(days), { active:3, longest:3, busiest:days[1], topMonth:'2024-02' });
  const data = { from:days[0].date, to:days.at(-1).date, days, totals:{ tasks:6 } };
  assert.ok(!yearCSV(data,data).includes('Private'));
});
