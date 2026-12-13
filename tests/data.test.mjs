import test from 'node:test';
import assert from 'node:assert/strict';
import { filterIndexUpTo, getDayEdition } from '../src/lib/data.ts';

function makeIndex(dates) {
  return {
    generatedAt: '2026-12-13T00:00:00Z',
    latestDate: dates[0] ?? '',
    dates,
    entries: dates.map((date) => ({
      date,
      locales: {
        'tr-TR': { word: `kelime-${date}`, idiom: '', proverb: '', quoteAuthor: '', geography: '', scienceTitle: '', keywords: [] },
        'en-US': { word: `word-${date}`, idiom: '', proverb: '', quoteAuthor: '', geography: '', scienceTitle: '', keywords: [] },
        'en-GB': { word: `word-${date}`, idiom: '', proverb: '', quoteAuthor: '', geography: '', scienceTitle: '', keywords: [] },
      },
    })),
  };
}

test('filterIndexUpTo removes future dates and updates latestDate', () => {
  const index = makeIndex(['2026-12-15', '2026-12-14', '2026-12-13', '2026-12-12']);
  const filtered = filterIndexUpTo(index, '2026-12-13');

  assert.equal(filtered.latestDate, '2026-12-13');
  assert.deepEqual(filtered.dates, ['2026-12-13', '2026-12-12']);
  assert.deepEqual(
    filtered.entries.map((e) => e.date),
    ['2026-12-13', '2026-12-12']
  );

  const allFuture = filterIndexUpTo(makeIndex(['2026-12-15', '2026-12-14']), '2026-12-13');
  assert.equal(allFuture.latestDate, '');
  assert.deepEqual(allFuture.dates, []);
  assert.deepEqual(allFuture.entries, []);
});

test('getDayEdition blocks future dates and caps nextDate at maxDate', async () => {
  const future = await getDayEdition('2026-12-14', 'tr-TR', 'TR', '2026-12-13');
  assert.equal(future, null);

  const today = await getDayEdition('2026-12-13', 'tr-TR', 'TR', '2026-12-13');
  assert.ok(today);
  assert.equal(today.nextDate, null);
  assert.equal(today.prevDate, '2026-12-12');

  const yesterday = await getDayEdition('2026-12-12', 'tr-TR', 'TR', '2026-12-13');
  assert.ok(yesterday);
  assert.equal(yesterday.nextDate, '2026-12-13');
});
