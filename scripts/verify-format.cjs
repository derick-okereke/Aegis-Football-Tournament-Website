/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS hook loads the app's TypeScript modules for this Node-only format check. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

require.extensions['.ts'] = (module, filename) => {
  const source = fs.readFileSync(filename, 'utf8');
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    fileName: filename,
  });
  module._compile(compiled.outputText, filename);
};

const { PLAYERS } = require('../src/lib/players.ts');
const { createStateFromSelection } = require('../src/lib/storage.ts');
const { computeSeeding, generateKnockoutMatchesForPlayerCount, resolveKnockoutSlots } = require('../src/lib/tournament.ts');

const state = createStateFromSelection(PLAYERS.map((player) => player.id));
assert.equal(PLAYERS.length, 14);
assert.equal(new Set(PLAYERS.map((player) => player.id)).size, PLAYERS.length);
for (const player of PLAYERS) {
  assert.ok(player.ratings, `${player.name} is missing ratings`);
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'public', player.avatarAsset)), `${player.name} avatar is missing`);
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'public', player.badgeAsset)), `${player.name} badge is missing`);
}
assert.equal(PLAYERS.find((player) => player.id === 'deon').ratings.overall, 92);
assert.deepEqual(['sanctum', 'apex', 'zenith'].map((group) => state.players.filter((player) => player.group === group).length), [5, 5, 4]);
assert.equal(state.groupMatches.length, 26);
assert.equal(state.knockoutMatches.length, 13);
assert.equal(state.knockoutMatches.filter((match) => match.round === 'round-of-16').length, 6);
assert.equal(computeSeeding(state), null);

const completed = { ...state, groupMatches: state.groupMatches.map((match) => ({ ...match, scoreA: 1, scoreB: 0 })) };
const seeds = computeSeeding(completed);
assert.ok(seeds);
assert.equal(Object.keys(seeds).length, 14);
assert.equal(new Set(Object.values(seeds)).size, 14);

let resolved = resolveKnockoutSlots(state.knockoutMatches, seeds);
assert.ok(resolved.filter((match) => match.round === 'round-of-16').every((match) => match.slotA.playerId && match.slotB.playerId));
assert.equal(resolved.find((match) => match.id === 'qf1').slotA.playerId, seeds[1]);
assert.equal(resolved.find((match) => match.id === 'qf4').slotA.playerId, seeds[2]);

const roundOf16Winners = resolved.map((match) => match.round === 'round-of-16' ? { ...match, winnerId: match.slotA.playerId } : match);
resolved = resolveKnockoutSlots(roundOf16Winners, seeds);
assert.ok(resolved.filter((match) => match.round === 'quarterfinal').every((match) => match.slotA.playerId && match.slotB.playerId));

const original = generateKnockoutMatchesForPlayerCount(7);
assert.equal(original.length, 6);
assert.deepEqual(original.filter((match) => match.round === 'quarterfinal').map((match) => [match.slotA.seed, match.slotB.seed]), [[2, 7], [3, 6], [4, 5]]);
assert.equal(original.find((match) => match.id === 'sf1').slotB.sourceMatchId, 'qf3');

for (let count = 6; count <= PLAYERS.length; count++) {
  const selectedIds = PLAYERS.slice(0, count).map((player) => player.id);
  const tournament = createStateFromSelection(selectedIds);
  const sizes = ['sanctum', 'apex', 'zenith'].map((group) => tournament.players.filter((player) => player.group === group).length);
  assert.ok(Math.max(...sizes) - Math.min(...sizes) <= 1, `${count} players have unbalanced groups`);
  assert.equal(tournament.groupMatches.length, sizes.reduce((total, size) => total + size * (size - 1) / 2, 0));
  assert.equal(tournament.knockoutMatches.length, count - 1, `${count} players need ${count - 1} knockout matches`);
  const openingSeeds = tournament.knockoutMatches.flatMap((match) => [match.slotA.seed, match.slotB.seed].filter((seed) => seed !== undefined));
  assert.deepEqual([...openingSeeds].sort((a, b) => a - b), Array.from({ length: count }, (_, index) => index + 1), `${count} players must each enter the bracket once`);
  const scored = { ...tournament, groupMatches: tournament.groupMatches.map((match) => ({ ...match, scoreA: 1, scoreB: 0 })) };
  const seedMap = computeSeeding(scored);
  assert.ok(seedMap);
  assert.equal(new Set(Object.values(seedMap)).size, count);
  const resolvedOpening = resolveKnockoutSlots(tournament.knockoutMatches, seedMap);
  assert.ok(resolvedOpening.every((match) => !match.slotA.seed || match.slotA.playerId));
}

console.log('Season 2: 14 players, 5/5/4 groups, 26 group fixtures, 13 knockout fixtures and feeder slots verified.');
console.log('Optional attendance: every selection size from 6 to 14 has balanced groups and a complete knockout.');
console.log('Season 1: original seven-player Tribunal wiring verified.');
