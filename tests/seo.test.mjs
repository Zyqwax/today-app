import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCanonicalUrl,
  buildHreflangs,
  buildEditionSeo,
  buildStaticPageSeo,
} from '../src/lib/seo.ts';

function makeMockEdition(date) {
  return {
    date,
    todayHolidays: [],
    upcomingHoliday: null,
    prevDate: null,
    nextDate: null,
    shared: {
      date,
      status: 'reviewed',
      generatedBy: 'test',
      onThisDay: {
        events: [
          {
            year: 1903,
            text: {
              'tr-TR': 'Örnek tarih olayı.',
              'en-US': 'Sample historical event.',
              'en-GB': 'Sample historical event.',
            },
            sourceUrl: 'https://example.com',
          },
        ],
        births: [],
        deaths: [],
      },
      scienceFact: {
        category: 'Physics',
        sourceName: 'Example',
        sourceUrl: 'https://example.com',
        text: {
          'tr-TR': { title: 'Bilim', summary: 'Özet', whyItMatters: 'Önem' },
          'en-US': { title: 'Science', summary: 'Summary', whyItMatters: 'Importance' },
          'en-GB': { title: 'Science', summary: 'Summary', whyItMatters: 'Importance' },
        },
      },
      geography: {
        countryCode: 'TR',
        coordinates: { lat: 41, lng: 29 },
        sourceUrl: 'https://example.com',
        text: {
          'tr-TR': { place: 'İstanbul', region: 'Marmara', summary: 'Özet', funFact: 'Bilgi' },
          'en-US': { place: 'Istanbul', region: 'Marmara', summary: 'Summary', funFact: 'Fact' },
          'en-GB': { place: 'Istanbul', region: 'Marmara', summary: 'Summary', funFact: 'Fact' },
        },
      },
    },
    localized: {
      date,
      locale: 'tr-TR',
      word: {
        term: 'münzevi',
        pronunciation: '/mynzeviː/',
        partOfSpeech: 'sıfat',
        definition: 'İnsanlardan uzak yaşayan, tek başına kalmayı seçen.',
        example: 'Münzevi bir hayat sürüyordu.',
        origin: 'Arapça',
        sourceUrl: 'https://example.com',
      },
      idiom: {
        expression: 'gözü açık',
        meaning: 'uyanık',
        example: 'ö',
        origin: 'tr',
        sourceUrl: 'https://example.com',
      },
      proverb: {
        text: 'Damlaya damlaya göl olur',
        meaning: 'birikim',
        usage: 'k',
        sourceUrl: 'https://example.com',
      },
      quote: {
        text: 'Söz',
        author: 'Yazar',
        authorNote: 'Not',
        sourceUrl: 'https://example.com',
      },
      etymology: {
        word: 'münzevi',
        rootLanguage: 'Arapça',
        chain: ['inziva', 'münzevi'],
        explanation: 'açıklama',
        sourceUrl: 'https://example.com',
      },
      quiz: {
        question: 'Soru?',
        options: ['A', 'B', 'C', 'D'],
        correctIndex: 0,
        explanation: 'Açıklama',
      },
      puzzle: {
        type: 'logic',
        title: 'Bulmaca',
        prompt: 'Soru',
        hints: [],
        answer: '1',
        acceptedAnswers: ['1'],
        explanation: 'Açıklama',
      },
      wordGame: {
        answer: 'KALEM',
        hint: 'Yazı aracı',
      },
    },
  };
}

test('buildCanonicalUrl and buildHreflangs target today.zyqwax.com', () => {
  assert.equal(buildCanonicalUrl('tr'), 'https://today.zyqwax.com/tr/');
  assert.equal(
    buildCanonicalUrl('en-us', '2026/12/13/'),
    'https://today.zyqwax.com/en-us/2026/12/13/'
  );

  const hreflangs = buildHreflangs('archive/');
  assert.deepEqual(hreflangs, [
    { hreflang: 'tr', href: 'https://today.zyqwax.com/tr/archive/' },
    { hreflang: 'en-US', href: 'https://today.zyqwax.com/en-us/archive/' },
    { hreflang: 'en-GB', href: 'https://today.zyqwax.com/en-gb/archive/' },
    { hreflang: 'x-default', href: 'https://today.zyqwax.com/en-us/archive/' },
  ]);
});

test('buildEditionSeo produces localized TR and EN keywords, titles, and JSON-LD', () => {
  const trEdition = makeMockEdition('2026-12-13');
  const trSeo = buildEditionSeo({
    locale: 'tr',
    date: '2026-12-13',
    edition: trEdition,
    isDatedPermalink: true,
  });

  assert.match(trSeo.title, /Günün Kelimesi \(münzevi\)/);
  assert.match(trSeo.title, /Tarihte Bugün Ne Oldu\?/);
  assert.match(trSeo.title, /\| Bugün$/);
  assert.match(trSeo.keywords, /günün kelimesi/);
  assert.match(trSeo.keywords, /tarihte bugün ne oldu/);
  assert.equal(trSeo.ogType, 'article');
  assert.equal(trSeo.noindex, false);
  const trGraph = trSeo.jsonLd['@graph'];
  assert.equal(trGraph.length, 3);
  assert.equal(trGraph[0]['@type'], 'WebSite');
  assert.equal(trGraph[1]['@type'], 'Article');
  assert.equal(trGraph[2]['@type'], 'DefinedTerm');

  const enEdition = makeMockEdition('2026-12-13');
  enEdition.localized.word.term = 'ephemeral';
  enEdition.localized.word.definition = 'Lasting for a very short time.';
  const enSeo = buildEditionSeo({
    locale: 'en-us',
    date: '2026-12-13',
    edition: enEdition,
    isDatedPermalink: false,
  });

  assert.match(enSeo.title, /Word of the Day \(ephemeral\)/);
  assert.match(enSeo.title, /On This Day in History \| Today$/);
  assert.match(enSeo.keywords, /word of the day/);
  assert.match(enSeo.keywords, /on this day in history/);
  assert.equal(enSeo.jsonLd['@graph'][1].mainEntityOfPage, 'https://today.zyqwax.com/en-us/');

  const missingSeo = buildEditionSeo({
    locale: 'tr',
    date: '2026-12-13',
    edition: null,
  });
  assert.equal(missingSeo.ogType, 'website');
  assert.equal(missingSeo.jsonLd['@graph'].length, 1);
});

test('buildStaticPageSeo marks favorites as noindex and archive as indexable', () => {
  const archive = buildStaticPageSeo('tr', 'archive');
  assert.equal(archive.noindex, false);
  assert.match(archive.title, /Arşiv/);

  const favorites = buildStaticPageSeo('en-gb', 'favorites');
  assert.equal(favorites.noindex, true);
  assert.match(favorites.title, /Saved \| Today/);
});
