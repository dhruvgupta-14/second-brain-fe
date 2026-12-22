import test from 'node:test';
import assert from 'node:assert/strict';
import { suggestTags } from '../src/lib/tagSuggestions.js';
test('suggests relevant missing tags from local captions only', () => {
  assert.deepEqual(suggestTags({ title:'Gym tutorial', description:'React app', tags:['CODING'] }), ['fitness','learning']);
  assert.deepEqual(suggestTags({ title:'reactor', tags:[] }), []);
  assert.deepEqual(suggestTags({ title:'React', tags:Array.from({ length:30 }, (_,i) => String(i)) }), []);
});
