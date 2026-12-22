import assert from 'node:assert/strict';
import test from 'node:test';
import { groups, passwords, primaryTabs, readSections, searchSections, sectionFor } from '../src/components/navigation/sections.js';

const paths = (items) => items.map((item) => item.to);

test('keeps mobile tabs stable and every section discoverable once', () => {
  assert.deepEqual(paths(primaryTabs), ['/', '/library', '/tasks']);
  const directory = paths(searchSections(''));
  assert.equal(new Set(directory).size, directory.length);
  assert.deepEqual(directory.sort(), [
    '/', '/areas', '/buylist', '/expenses', '/food', '/goals', '/habits', '/journal',
    '/library', '/settings', '/sleep', '/tasks', '/terms', '/vault', '/watchlist',
    '/calendar',
    '/timeline',
    '/focus',
    '/reminders',
    '/countdowns',
    '/decisions',
    '/water',
    '/weight',
    '/workouts',
    '/mood',
    '/medicines',
    '/screen',
    '/income',
    '/finance',
    '/subscriptions',
    '/loans',
    '/savings',
    '/wealth',
    '/bills',
    '/books',
    '/learning',
    '/flashcards',
    '/quotes',
    '/ideas',
    '/people',
    '/travel',
    '/reports',
  ].sort());
  assert.equal(passwords.reloadDocument, true);
});

test('finds labels, categories and aliases across collapsed groups', () => {
  assert.deepEqual(paths(searchSections('  LIFE ARE ')), ['/areas']);
  assert.deepEqual(paths(searchSections('budget')), ['/expenses']);
  assert.deepEqual(paths(searchSections('health Nap')), ['/sleep']);
  assert.deepEqual(paths(searchSections('finance')), paths(groups.find((g) => g.name === 'Finance').items));
  assert.deepEqual(paths(searchSections('vault')), ['/vault']);
  assert.deepEqual(searchSections('no match'), []);
  for (const { items } of groups) {
    for (const item of items) assert.ok(searchSections(item.label).includes(item));
  }
});

test('recognises detail pages by section without recording entry IDs or sensitive routes', () => {
  assert.equal(sectionFor('/journal/entry-id').to, '/journal');
  assert.equal(sectionFor('/goals/goal-id').to, '/goals');
  assert.equal(sectionFor('/areas/area-id').to, '/areas');
  for (const path of ['/', '/vault', '/settings', '/share', '/terms-old']) assert.equal(sectionFor(path), undefined);
});

test('preserves preference order and ignores duplicate, unknown and private paths', () => {
  assert.deepEqual(paths(readSections('/food,/vault,/journal/id,/food,/tasks?q=private,/goals,garbage')), ['/food', '/goals']);
  assert.deepEqual(readSections(''), []);
});
