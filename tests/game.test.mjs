import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

/** Deterministic PRNG (Mulberry32) so tests stay reproducible */
function createSeededRng(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let viteServer;
let BUILTIN_CATEGORIES;
let SAME_CATEGORY_CLUSTERS;
let pickSameCategoryAlternativeWord;
let gameLogic;
let storage;

before(async () => {
  viteServer = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'silent',
  });

  ({ BUILTIN_CATEGORIES } = await viteServer.ssrLoadModule('/src/data/words.ts'));
  ({ SAME_CATEGORY_CLUSTERS, pickSameCategoryAlternativeWord } =
    await viteServer.ssrLoadModule('/src/data/alternativeWords.ts'));
  gameLogic = await viteServer.ssrLoadModule('/src/utils/gameLogic.ts');
  storage = await viteServer.ssrLoadModule('/src/utils/storage.ts');
});

after(async () => {
  if (viteServer) {
    await viteServer.close();
  }
});

function makePlayers(count) {
  return Array.from({ length: count }, (_, idx) => ({
    id: `p${idx + 1}`,
    name: `Player ${idx + 1}`,
  }));
}

describe('Imposter Rotation & Role Assignment', () => {
  it('enforces max imposter counts and clamps safely', () => {
    assert.equal(gameLogic.getMaxImposters(3), 1);
    assert.equal(gameLogic.getMaxImposters(4), 1);
    assert.equal(gameLogic.getMaxImposters(5), 2);
    assert.equal(gameLogic.getMaxImposters(7), 2);
    assert.equal(gameLogic.getMaxImposters(8), 3);
    assert.equal(gameLogic.getMaxImposters(12), 3);

    assert.equal(gameLogic.clampImposterCount(3, 4), 1);
    assert.equal(gameLogic.clampImposterCount(0, 5), 1);
    assert.equal(gameLogic.clampImposterCount(3, 8), 3);
  });

  it('prevents consecutive imposter repeats for 1 imposter across all valid player counts (3..12)', () => {
    const rng = createSeededRng(101);
    for (let n = 3; n <= 12; n++) {
      const players = makePlayers(n);
      let prevIds = [];
      for (let round = 0; round < 200; round++) {
        const assignments = gameLogic.assignRoles(players, 1, prevIds, rng);
        const imps = assignments.filter((a) => a.isImposter).map((a) => a.playerId);
        assert.equal(imps.length, 1);
        for (const id of imps) {
          assert.equal(prevIds.includes(id), false, `Repeated imposter ${id} at n=${n}, r=${round}`);
        }
        prevIds = imps;
      }
    }
  });

  it('prevents team overlap across consecutive rounds for multi-imposter setups (5/2, 6/2, 8/3, 12/3)', () => {
    const rng = createSeededRng(2026);
    const cases = [
      [5, 2],
      [6, 2],
      [7, 2],
      [8, 3],
      [10, 3],
      [12, 3],
    ];

    for (const [n, k] of cases) {
      const players = makePlayers(n);
      let prevIds = [];
      for (let round = 0; round < 250; round++) {
        const assignments = gameLogic.assignRoles(players, k, prevIds, rng);
        const imps = assignments.filter((a) => a.isImposter).map((a) => a.playerId);
        assert.equal(imps.length, k);
        const overlap = imps.filter((id) => prevIds.includes(id));
        assert.equal(overlap.length, 0, `Unexpected overlap for ${n}/${k} at round ${round}`);
        prevIds = imps;
      }
    }
  });

  it('minimizes overlap gracefully when mathematical full avoidance is impossible', () => {
    const rng = createSeededRng(77);
    const players = makePlayers(3);
    // Asking for 2 imposters with 2 previous imposters leaves only 1 fresh player
    const assignments = gameLogic.assignRoles(players, 2, ['p1', 'p2'], rng);
    const imps = assignments.filter((a) => a.isImposter).map((a) => a.playerId);
    assert.equal(imps.length, 2);
    assert.ok(imps.includes('p3'), 'Fresh eligible player p3 must always be included first');
    const overlapCount = imps.filter((id) => id === 'p1' || id === 'p2').length;
    assert.equal(overlapCount, 1);
  });

  it('maintains fair uniform distribution across players with zero positional bias (5,000 rounds)', () => {
    const rng = createSeededRng(999);
    const players = makePlayers(5);
    const counts = Object.fromEntries(players.map((p) => [p.id, 0]));
    let prev = [];

    for (let r = 0; r < 5000; r++) {
      const assignments = gameLogic.assignRoles(players, 2, prev, rng);
      const imps = assignments.filter((a) => a.isImposter).map((a) => a.playerId);
      for (const id of imps) counts[id]++;
      prev = imps;
    }

    // Expected picks per player = 5000 * (2 / 5) = 2000. Tolerance ±150 (~3.75%)
    for (const p of players) {
      assert.ok(
        Math.abs(counts[p.id] - 2000) < 150,
        `Biased count for ${p.id}: ${counts[p.id]} vs expected 2000`
      );
    }
  });
});

describe('Word Selection & Same Category Alternative Word Mode', () => {
  it('verifies all 632 built-in words belong to valid clusters and always resolve a different word in the same category', () => {
    const rng = createSeededRng(303);
    let totalChecked = 0;

    for (const cat of BUILTIN_CATEGORIES) {
      const validWords = new Set(cat.words.map((w) => w.word));
      const clusters = SAME_CATEGORY_CLUSTERS[cat.id] ?? [];
      for (const group of clusters) {
        for (const word of group) {
          assert.ok(validWords.has(word), `Cluster word "${word}" not in category ${cat.id}`);
        }
      }

      for (const w of cat.words) {
        for (const diff of ['easy', 'medium', 'hard']) {
          const res = pickSameCategoryAlternativeWord(cat, w, diff, [], rng);
          assert.ok(res.alternativeWord, `Missing alternative for ${cat.id}:${w.word} (${diff})`);
          assert.ok(validWords.has(res.alternativeWord.word));
          assert.notEqual(
            res.alternativeWord.word.toLowerCase(),
            w.word.toLowerCase()
          );
          totalChecked++;
        }
      }
    }

    assert.equal(totalChecked, 632 * 3);
  });

  it('keeps secretWord distinct from imposterClueWord, shares one alternative across imposters, and avoids immediate repeats across rounds', () => {
    const rng = createSeededRng(404);
    const players = makePlayers(6);
    const cfg = {
      ...storage.DEFAULT_CONFIG,
      players,
      imposterCount: 2,
      impostersKnowEachOther: true,
      imposterClueType: 'same_category_word',
      imposterKnowsClue: false,
      selectedCategoryIds: ['bollywood-celebrities', 'indian-cricketers'],
      randomCategoryMode: false,
      difficulty: 'easy',
    };

    let recentIds = [];
    let recentClues = [];
    let lastWordId = null;
    let prevImps = [];

    for (let r = 1; r <= 12; r++) {
      const res = gameLogic.createRound(
        BUILTIN_CATEGORIES,
        cfg,
        r,
        recentIds,
        lastWordId,
        recentClues,
        prevImps,
        rng
      );
      assert.ok(res);
      const { round } = res;
      assert.notEqual(round.secretWord.id, lastWordId);
      assert.equal(round.imposterClueType, 'same_category_word');
      assert.equal(round.imposterKnowsClue, false);
      assert.ok(round.imposterClueWord);
      assert.ok(round.category.words.some((w) => w.word === round.imposterClueWord));
      assert.notEqual(round.imposterClueWord.toLowerCase(), round.secretWord.word.toLowerCase());

      // Ensure zero overlap with previous round imposters
      for (const impId of res.selectedImposterIds) {
        assert.equal(prevImps.includes(impId), false);
      }

      recentIds = res.updatedRecentWordIds;
      recentClues = res.updatedRecentClues;
      lastWordId = round.secretWord.id;
      prevImps = res.selectedImposterIds;
    }
  });

  it('handles custom categories (2+ words, cross-difficulty, and 1-word graceful fallback) cleanly', () => {
    const rng = createSeededRng(505);
    const customMulti = {
      id: 'custom_snack',
      name: 'Snacks',
      description: 'Custom',
      icon: 'FolderHeart',
      isCustom: true,
      words: [
        { id: 'cs1', word: 'Samosa', difficulty: 'easy' },
        { id: 'cs2', word: 'Kachori', difficulty: 'hard' },
      ],
    };
    const multiPick = gameLogic.selectSameCategoryAlternativeWord(
      customMulti,
      customMulti.words[0],
      'easy',
      [],
      rng
    );
    assert.equal(multiPick.clue, 'Kachori');

    const customSolo = {
      id: 'custom_solo',
      name: 'Solo Deck',
      description: 'Custom',
      icon: 'FolderHeart',
      isCustom: true,
      words: [{ id: 'csolo1', word: 'OnlyWord', difficulty: 'easy' }],
    };
    const soloPick = gameLogic.selectSameCategoryAlternativeWord(
      customSolo,
      customSolo.words[0],
      'easy',
      [],
      rng
    );
    assert.equal(soloPick.clue, null);
  });

  it('assigns null imposterClueWord in category and none clue modes', () => {
    const rng = createSeededRng(606);
    const players = makePlayers(4);
    for (const mode of ['category', 'none']) {
      const res = gameLogic.createRound(
        BUILTIN_CATEGORIES,
        {
          ...storage.DEFAULT_CONFIG,
          players,
          imposterClueType: mode,
        },
        1,
        [],
        null,
        [],
        [],
        rng
      );
      assert.ok(res);
      assert.equal(res.round.imposterClueType, mode);
      assert.equal(res.round.imposterClueWord, null);
    }
  });
});

describe('Voting, Scoring, Guess Matching & Leaderboard', () => {
  it('normalizes word guesses accurately', () => {
    assert.equal(gameLogic.isGuessMatch('Belan', 'Belan (Rolling Pin)'), true);
    assert.equal(gameLogic.isGuessMatch('  shah   rukh khan ', 'Shah Rukh Khan'), true);
    assert.equal(gameLogic.isGuessMatch('HeraPheri', 'Hera Pheri'), true);
    assert.equal(gameLogic.isGuessMatch('Aamir', 'Aamir Khan'), false);
    assert.equal(gameLogic.isGuessMatch('', 'Aamir Khan'), false);
  });

  it('blocks self-votes and computes ties correctly in tallyIndividualVotes', () => {
    const assignments = [
      { playerId: 'p1', playerName: 'A', isImposter: true },
      { playerId: 'p2', playerName: 'B', isImposter: false },
      { playerId: 'p3', playerName: 'C', isImposter: false },
      { playerId: 'p4', playerName: 'D', isImposter: false },
    ];
    const tally = gameLogic.tallyIndividualVotes(assignments, {
      p1: 'p1', // self-vote must be ignored
      p2: 'p1',
      p3: 'p4',
      p4: 'p2',
    });
    assert.equal(tally.counts.p1, 1);
    assert.equal(tally.counts.p4, 1);
    assert.equal(tally.counts.p2, 1);
    assert.equal(tally.counts.p3, 0);
    assert.equal(tally.isTie, true);
    assert.deepEqual(tally.topCandidateIds.sort(), ['p1', 'p2', 'p4']);
  });

  it('awards Continuous Play points fairly for group & individual modes including bonuses', () => {
    const assignments = [
      { playerId: 'p1', playerName: 'A', isImposter: true },
      { playerId: 'p2', playerName: 'B', isImposter: true },
      { playerId: 'p3', playerName: 'C', isImposter: false },
      { playerId: 'p4', playerName: 'D', isImposter: false },
      { playerId: 'p5', playerName: 'E', isImposter: false },
    ];

    const round = {
      roundNumber: 1,
      category: BUILTIN_CATEGORIES[0],
      secretWord: BUILTIN_CATEGORIES[0].words[0],
      assignments,
      impostersKnowEachOther: true,
      imposterClueType: 'category',
      imposterKnowsClue: true,
      imposterClueWord: null,
      startingPlayerName: 'A',
      votedPlayerIds: ['p1'],
      caughtImposterIds: ['p1'],
      individualVotes: { p3: 'p1', p4: 'p2', p5: 'p3', p1: 'p3', p2: 'p4' },
      imposterGuessAttempt: 'Sholay',
      imposterGuessCorrect: true,
      winner: 'imposters',
    };

    const events = gameLogic.calculateContinuousRoundScores(round, 'individual');
    const byId = Object.fromEntries(events.map((e) => [e.playerId, e.points]));
    assert.equal(byId.p3, 3); // C caught p1 (+3)
    assert.equal(byId.p4, 3); // D voted p2 (also imposter, +3)
    assert.equal(byId.p5, undefined); // E voted p3 (wrong)
    assert.equal(byId.p1, 5); // p1 caught + guessed word (+5)
    assert.equal(byId.p2, 3); // p2 escaped detection (+3)

    const lb = gameLogic.buildLeaderboard(
      assignments.map((a) => ({ id: a.playerId, name: a.playerName })),
      { p1: 5, p2: 3, p3: 3, p4: 3, p5: 0 },
      {},
      events
    );
    assert.equal(lb[0].rank, 1);
    assert.equal(lb[1].rank, 2);
    assert.equal(lb[2].rank, 2);
    assert.equal(lb[3].rank, 2);
    assert.equal(lb[4].rank, 5);
  });
});

describe('LocalStorage Settings Persistence & Compatibility', () => {
  it('safely loads legacy, corrupted, and previous related_word configs', () => {
    const store = new Map();
    globalThis.window = {
      localStorage: {
        getItem: (k) => store.get(k) ?? null,
        setItem: (k, v) => store.set(k, v),
        removeItem: (k) => store.delete(k),
      },
    };

    const allIds = BUILTIN_CATEGORIES.map((c) => c.id);

    // Corrupted JSON fallback
    store.set('khi_config_v1', '{not valid json');
    let cfg = storage.loadConfig(allIds);
    assert.equal(cfg.imposterClueType, 'category');
    assert.equal(cfg.imposterKnowsClue, true);
    assert.equal(cfg.players.length, 4);

    // Legacy config without clue fields
    store.set(
      'khi_config_v1',
      JSON.stringify({
        players: makePlayers(5),
        imposterCount: 2,
        difficulty: 'hard',
        timerDuration: 120,
      })
    );
    cfg = storage.loadConfig(allIds);
    assert.equal(cfg.imposterClueType, 'category');
    assert.equal(cfg.imposterKnowsClue, true);
    assert.equal(cfg.difficulty, 'hard');
    assert.equal(cfg.timerDuration, 120);

    // Migration from related_word -> same_category_word
    store.set(
      'khi_config_v1',
      JSON.stringify({
        players: makePlayers(4),
        imposterClueType: 'related_word',
        imposterKnowsClue: false,
      })
    );
    cfg = storage.loadConfig(allIds);
    assert.equal(cfg.imposterClueType, 'same_category_word');
    assert.equal(cfg.imposterKnowsClue, false);

    // Roundtrip save & clear
    storage.saveConfig({ ...cfg, imposterClueType: 'none' });
    assert.equal(storage.loadConfig(allIds).imposterClueType, 'none');
    storage.clearAllSavedData();
    assert.equal(storage.loadConfig(allIds).imposterClueType, 'category');
  });
});
