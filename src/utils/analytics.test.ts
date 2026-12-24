import test from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLE_GRID_MATCHES } from '../data/sampleMatches';
import { ACTIVE_POOL_MAPS, ALL_MAPS, CLASSIC_MAPS } from '../data/maps';
import { computeAnalytics, formatRoundTime, getAvailablePlayers } from './analytics';
import { createDemoGridMatch, parseGridLogContent } from './gridParser';
import { generateCoachBriefMarkdown } from './exportBrief';

test('formatRoundTime formats seconds remaining accurately', () => {
  assert.equal(formatRoundTime(100), '1:40');
  assert.equal(formatRoundTime(78), '1:18');
  assert.equal(formatRoundTime(60), '1:00');
  assert.equal(formatRoundTime(5), '0:05');
  assert.equal(formatRoundTime(0), '0:00');
  assert.equal(formatRoundTime(-4), '0:00');
  assert.equal(formatRoundTime(125), '1:40');
});

test('map registry defines 7 Active Pool and 6 Classic maps (13 total)', () => {
  assert.equal(ACTIVE_POOL_MAPS.length, 7);
  assert.equal(CLASSIC_MAPS.length, 6);
  assert.equal(ALL_MAPS.length, 13);
  assert.equal(new Set(ALL_MAPS).size, 13);
});

test('sample dataset contains 52 pro matches across all 13 official VALORANT maps', () => {
  assert.equal(SAMPLE_GRID_MATCHES.length, 52);
  const maps = new Set(SAMPLE_GRID_MATCHES.map((m) => m.map));
  assert.equal(maps.size, 13);
  for (const mId of ALL_MAPS) {
    assert.equal(maps.has(mId), true, `Missing sample matches for ${mId}`);
  }
  const teams = new Set(SAMPLE_GRID_MATCHES.map((m) => m.team));
  assert.equal(teams.has('Cloud9'), true);
  assert.equal(teams.has('Opponent A (Sentinels)'), true);
  assert.equal(teams.has('Opponent B (NRG)'), true);
  assert.equal(teams.has('Opponent C (Fnatic)'), true);
});

test('computeAnalytics succeeds across every one of the 13 maps with windows, buckets, and setups', () => {
  for (const mapId of ALL_MAPS) {
    for (const side of ['Defense', 'Attack'] as const) {
      const analytics = computeAnalytics(SAMPLE_GRID_MATCHES, {
        map: mapId,
        side,
        buyType: 'All',
        team: 'Opponent A (Sentinels)',
        player: 'All',
      });
      assert.equal(analytics.matchesCount, 1, `Expected 1 match for ${mapId} ${side}`);
      assert.equal(analytics.rounds.length, 8, `Expected 8 rounds for ${mapId} ${side}`);
      assert.equal(analytics.coverageBuckets.length, 10);
      assert.equal(analytics.vulnerableWindows.length, 3, `Expected 3 windows for ${mapId} ${side}`);
      assert.ok(analytics.topSetups.length >= 1 && analytics.topSetups.length <= 5);
      assert.ok(analytics.operatorStats.aggressionIndex >= 0 && analytics.operatorStats.aggressionIndex <= 100);
      assert.ok(analytics.utilityClusters.length > 0);
    }
  }
});

test('filtering by map, side, and buyType narrows rounds accurately', () => {
  const havenPistol = computeAnalytics(SAMPLE_GRID_MATCHES, {
    map: 'Haven',
    side: 'Attack',
    buyType: 'Pistol',
    team: 'All',
    player: 'All',
  });
  assert.equal(havenPistol.matchesCount, 4);
  assert.ok(havenPistol.rounds.every((r) => r.side === 'Attack' && r.buyType === 'Pistol'));

  const players = getAvailablePlayers(SAMPLE_GRID_MATCHES, 'Summit', 'Cloud9');
  assert.equal(players.includes('OXY'), true);
});

test('parseGridLogContent accepts all new maps (Bind, Corrode, Summit, Fracture) and rejects malformed text', () => {
  for (const mapId of ['Bind', 'Corrode', 'Summit', 'Fracture', 'Abyss', 'Sunset'] as const) {
    const demo = createDemoGridMatch(0, mapId);
    const jsonRes = parseGridLogContent(JSON.stringify(demo), `${mapId}.json`);
    assert.equal(jsonRes.ok, true);
    assert.equal(jsonRes.matches.length, 1);
    assert.equal(jsonRes.matches[0].map, mapId);
  }

  const jsonl = [
    JSON.stringify({ map: 'Bind', team: 'CustomOrg', roundId: 'GRID-BND-99-R01', side: 'Defense', type: 'Smoke', abilityName: 'Sky Smoke', x: 70, y: 50, timestamp: 90 }),
    JSON.stringify({ map: 'Bind', team: 'CustomOrg', roundId: 'GRID-BND-99-R01', side: 'Defense', eventType: 'duel', weapon: 'Operator', outcome: 'kill', x1: 72, y1: 28, x2: 70, y2: 50, timestamp: 76 }),
  ].join('\n');
  const jsonlRes = parseGridLogContent(jsonl, 'stream.jsonl');
  assert.equal(jsonlRes.ok, true);
  assert.equal(jsonlRes.matches[0].map, 'Bind');
  assert.equal(jsonlRes.matches[0].rounds.length, 1);
  assert.equal(jsonlRes.matches[0].rounds[0].utility.length, 1);
  assert.equal(jsonlRes.matches[0].rounds[0].duels.length, 1);
  assert.equal(jsonlRes.matches[0].rounds[0].duels[0].isOperator, true);

  const badRes = parseGridLogContent('{not valid json', 'bad.json');
  assert.equal(badRes.ok, false);
  assert.ok(badRes.error);
});

test('generateCoachBriefMarkdown includes key sections and active filter context', () => {
  const filters = {
    map: 'Corrode' as const,
    side: 'Defense' as const,
    buyType: 'Full Buy' as const,
    team: 'Opponent C (Fnatic)',
    player: 'All',
  };
  const analytics = computeAnalytics(SAMPLE_GRID_MATCHES, filters);
  const md = generateCoachBriefMarkdown(analytics, filters);
  assert.ok(md.includes('AntiStrat.gg — Pre-Match Tactical Coach Brief'));
  assert.ok(md.includes('Opponent C (Fnatic)'));
  assert.ok(md.includes('Corrode'));
  assert.ok(md.includes('## 1. Operator Threat Profile'));
  assert.ok(md.includes('## 2. Top 3 Auto-Detected Vulnerable Windows'));
  assert.ok(md.includes('## 4. Top 5 Repeated Default Setups'));
});
