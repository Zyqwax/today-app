import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getMoonInfo,
  getMoonLitPath,
  getYearProgress,
  projectEquirectangular,
  foldSearchText,
} from '../src/lib/almanac-utils.ts';

test('getMoonInfo returns bounded illumination and phase for 2026-12-12', () => {
  const m = getMoonInfo('2026-12-12');
  assert.ok(m.phase >= 0 && m.phase < 1);
  assert.ok(m.illumination >= 0 && m.illumination <= 100);
  assert.ok(m.nameTr.length > 0 && m.nameEn.length > 0);
  const path = getMoonLitPath(m.phase);
  assert.ok(path.startsWith('M 12 3 A'));
});

test('getYearProgress handles standard and leap years and solar countdown', () => {
  const dec12 = getYearProgress('2026-12-12');
  assert.equal(dec12.dayOfYear, 346);
  assert.equal(dec12.daysInYear, 365);
  assert.equal(dec12.percent, 94.8);
  assert.ok(dec12.orbitAngleDeg > 340 && dec12.orbitAngleDeg < 342);
  assert.match(dec12.nextSolarEventTr, /Kış gündönümü · 9 gün/);
  assert.match(dec12.nextSolarEventEn, /Winter solstice in 9d/);

  const leapEnd = getYearProgress('2024-12-31');
  assert.equal(leapEnd.daysInYear, 366);
  assert.equal(leapEnd.dayOfYear, 366);
  assert.equal(leapEnd.percent, 100);
});

test('projectEquirectangular maps equator/prime meridian and Reykjavik', () => {
  assert.deepEqual(projectEquirectangular(0, 0, 320, 150), { x: 160, y: 75 });
  const rvk = projectEquirectangular(64.1466, -21.9426, 320, 150);
  assert.ok(rvk.x > 130 && rvk.x < 150);
  assert.ok(rvk.y > 15 && rvk.y < 30);
});

test('foldSearchText matches Turkish diacritics forgivingly', () => {
  assert.equal(foldSearchText('Mütevazı İstanbul Şehir', 'tr-TR'), 'mutevazi istanbul sehir');
  assert.equal(foldSearchText('İğne Örümcek Çiçek', 'tr-TR'), 'igne orumcek cicek');
});
