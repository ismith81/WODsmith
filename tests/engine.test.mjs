// Runs the WODsmith engine from index.html in node:vm and sweeps a seeded preference matrix.
// Usage: node tests/engine.test.mjs [--samples N]
import fs from 'node:fs';
import vm from 'node:vm';
import { isDeepStrictEqual } from 'node:util';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const block = (id) => {
  const match = html.match(new RegExp(`<script id="${id}">([\\s\\S]*?)</script>`));
  if (!match) throw new Error(`index.html has no <script id="${id}">`);
  return match[1];
};
const context = vm.createContext({});
vm.runInContext(block('wodsmith-data'), context);
vm.runInContext(block('wodsmith-engine'), context);
const W = context.WODsmith;
const BY_ID = new Map(W.MOVEMENTS.map((m) => [m.id, m]));
const LEVEL = { beginner: 0, intermediate: 1, advanced: 2 };

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ALL_EQUIPMENT = W.EQUIPMENT.map((e) => e.id);
const EQUIPMENT_SETS = {
  'full gym': { equipment: ALL_EQUIPMENT, bodyweight: true },
  'bodyweight only': { equipment: [], bodyweight: true },
  'dumbbell + rower': { equipment: ['dumbbell', 'rower'], bodyweight: true },
  'barbell only': { equipment: ['barbell'], bodyweight: false },
  'kettlebell + run': { equipment: ['kettlebell', 'run'], bodyweight: true },
  'nothing, bodyweight off': { equipment: [], bodyweight: false },
};
const FORMATS = ['random', 'amrap', 'emom', 'fortime'];
const DURATIONS = [null, 5, 10, 15, 20, 30];
const STIMULI = Object.keys(W.STIMULI);
const DIFFICULTIES = Object.keys(W.DIFFICULTY);
const SEEDS_PER_CELL = 2;

const usable = (m, prefs) => (m.equipment.length ? m.equipment.every((e) => prefs.equipment.includes(e)) : prefs.bodyweight);
const amounts = (item) => [item.amount].flat();
const NO_REST_KINDS = ['amrap', 'rounds', 'chipper', 'ladder'];
const UPPER_PATTERNS = ['horizontal-push', 'vertical-push', 'vertical-pull', 'horizontal-pull'];
const pushOrPullGymnastics = (m) => m.modality === 'G' && m.patterns.primary.some((p) => UPPER_PATTERNS.includes(p));
// Calibrated on a 20-minute Cindy: about 10 rounds (100 push-ups) for a beginner, 15 to 20 (150 to 200) intermediate.
const PUSH_PULL_LIMIT = { beginner: 160, intermediate: 250, advanced: 320 };

const failures = [];
const stats = { generated: 0, ok: 0, expectedFailures: 0, pickFailures: 0, byFormat: {}, byStructure: {}, maxPushPull: { beginner: 0, intermediate: 0, advanced: 0 }, maxHighSkill: 0, maxDoubleUnders: 0 };
const samples = [];

function fail(caseInfo, message) {
  failures.push({ message, ...caseInfo });
}

function run(prefs, opts, seed) {
  try {
    return W.generate(prefs, { ...opts, rng: mulberry32(seed) });
  } catch (err) {
    return { threw: err };
  }
}

// Every mechanically checkable item from the spec's QA "Validate that" list, per generated workout.
function validate(res, prefs, locked, seed) {
  const info = { seed, prefs, locked };
  const check = (cond, message) => { if (!cond) fail(info, message); };
  if (res.threw) return check(false, `generate threw: ${res.threw.stack}`);
  if (!res.ok) return check(typeof res.reason === 'string' && res.reason.length > 0 && res.reason.length < 120, `bad failure reason: ${JSON.stringify(res.reason)}`);

  const w = res.workout;
  const ms = w.items.map((it) => BY_ID.get(it.id));
  const required = new Set([...(prefs.include ?? []), ...locked]);
  const structure = W.STRUCTURES[w.structure];
  check(ms.every(Boolean), `unknown movement id in ${JSON.stringify(w.items)}`);
  if (!ms.every(Boolean) || !structure) return check(false, `unknown structure ${w.structure}`);

  ms.forEach((m) => check(usable(m, prefs), `${m.id} needs unavailable equipment ${m.equipment.join('+') || 'bodyweight'}`));
  ms.forEach((m) => check(!(prefs.exclude ?? []).includes(m.id), `excluded ${m.id} appeared`));
  (prefs.include ?? []).forEach((id) => check(w.items.some((it) => it.id === id), `required ${id} missing`));
  locked.forEach((id) => check(w.items.some((it) => it.id === id), `locked ${id} missing`));
  w.items.forEach((it, i) => {
    if (ms[i].unilateral) check(amounts(it).every((a) => a % 2 === 0), `unilateral ${it.id} has odd amount ${JSON.stringify(it.amount)}`);
  });

  check(new Set(w.items.map((it) => it.id)).size === w.items.length, 'duplicate movement');
  check(structure.formats.includes(w.format), `${w.structure} does not serve ${w.format}`);
  if (prefs.format !== 'random') check(w.format === prefs.format, `format ${w.format} != requested ${prefs.format}`);
  if (prefs.duration) check(Math.abs(w.duration - prefs.duration) <= 2, `duration ${w.duration} far from requested ${prefs.duration}`);
  if (required.size <= structure.moves[1]) {
    check(w.items.length >= structure.moves[0] && w.items.length <= structure.moves[1], `${w.structure} with ${w.items.length} movements`);
  }
  w.items.forEach((it, i) => {
    check(it.unit === ms[i].unit, `${it.id} unit ${it.unit} != ${ms[i].unit}`);
    check(amounts(it).every((a) => Number.isInteger(a) && a > 0), `${it.id} amount not a positive integer: ${JSON.stringify(it.amount)}`);
  });
  const SCHEME_RULES = {
    amrap: () => w.format === 'amrap',
    rounds: () => w.format === 'fortime' && Number.isInteger(w.scheme.rounds) && w.scheme.rounds >= 2,
    chipper: () => w.format === 'fortime',
    ladder: () => w.items.every((it) => !Array.isArray(it.amount)
      || it.amount.every((a, i) => i === 0 || (w.scheme.open ? a > it.amount[i - 1] : a < it.amount[i - 1]))),
    intervals: () => w.format === 'amrap' && w.duration === w.scheme.sets * w.scheme.work + (w.scheme.sets - 1) * w.scheme.rest,
    sets: () => w.format === 'fortime' && w.scheme.rest >= 1 && w.duration === w.scheme.sets * w.scheme.work + (w.scheme.sets - 1) * w.scheme.rest,
    emom: () => w.duration === w.scheme.rounds * w.scheme.interval * (w.scheme.rotate ? w.items.length : 1),
  };
  check(SCHEME_RULES[w.scheme.kind]?.() === true, `incoherent ${w.scheme.kind} scheme ${JSON.stringify(w.scheme)} for ${w.duration} min`);

  const est = W.estimate(w);
  const VOLUME_RULES = {
    amrap: () => est.rounds >= 2 && est.rounds <= 25,
    rounds: () => est.seconds <= w.duration * 60 && est.seconds >= w.duration * 60 * 0.4,
    chipper: () => est.seconds <= w.duration * 60 && est.seconds >= w.duration * 60 * 0.4,
    ladder: () => (w.scheme.open ? est.rounds >= 3 : est.seconds <= w.duration * 60 && est.seconds >= w.duration * 60 * 0.4),
    intervals: () => est.rounds >= 1.5,
    sets: () => est.seconds <= w.scheme.work * 60 && est.seconds >= w.scheme.work * 60 * 0.4,
    emom: () => est.seconds <= w.scheme.interval * 60 * 0.9,
  };
  check(VOLUME_RULES[w.scheme.kind](), `${w.scheme.kind} volume off: ${Math.round(est.seconds)}s, ${est.rounds.toFixed(1)} rounds, ${w.duration} min`);
  const TOTAL_REPS = {
    amrap: (a) => a[0] * est.rounds,
    rounds: (a) => a[0] * w.scheme.rounds,
    chipper: (a) => a[0],
    ladder: (a, i) => (w.scheme.open ? est.volume[i] : a.reduce((t, x) => t + x, 0)),
    intervals: (a) => a[0] * est.rounds * w.scheme.sets,
    sets: (a) => a[0] * w.scheme.sets,
    emom: (a) => a[0] * w.scheme.rounds,
  };
  if (w.difficulty === 'beginner' && ['amrap', 'intervals'].includes(w.scheme.kind)) {
    w.items.forEach((it, i) => {
      if (it.unit === 'reps') check(it.amount <= ms[i].reps.max * 0.75, `beginner gets ${it.amount} ${it.id} per round, top of its range is ${ms[i].reps.max}`);
    });
  }
  w.items.forEach((it, i) => {
    if (!pushOrPullGymnastics(ms[i])) return;
    const total = TOTAL_REPS[w.scheme.kind](amounts(it), i);
    stats.maxPushPull[w.difficulty] = Math.max(stats.maxPushPull[w.difficulty], total);
    check(total <= PUSH_PULL_LIMIT[w.difficulty], `${w.difficulty} gets ${Math.round(total)} ${it.id} in ${w.duration} min ${w.scheme.kind}`);
  });
  const totalOf = (keep) => w.items.reduce((t, it, i) => t + (keep(ms[i]) ? TOTAL_REPS[w.scheme.kind](amounts(it), i) : 0), 0);
  // Pistols are left out: Mary programs 10 a round for 20 minutes, so their volume follows the general cap.
  const highSkill = totalOf((m) => pushOrPullGymnastics(m) && m.complexity === 3);
  const doubleUnders = totalOf((m) => m.id === 'double-under');
  stats.maxHighSkill = Math.max(stats.maxHighSkill, highSkill);
  stats.maxDoubleUnders = Math.max(stats.maxDoubleUnders, doubleUnders);
  check(highSkill <= 40, `${Math.round(highSkill)} muscle-up-class reps in ${w.duration} min ${w.scheme.kind}, want at most 40`);
  check(doubleUnders <= 600, `${Math.round(doubleUnders)} double-unders in ${w.duration} min ${w.scheme.kind}, want at most 600`);
  w.items.forEach((it, i) => {
    const m = ms[i];
    const scale = w.scheme.kind === 'chipper' ? 3 : 1.5;
    if (m.unit === 'reps') check(amounts(it)[0] <= m.reps.max * scale, `${it.id} amount ${JSON.stringify(it.amount)} above its range`);
    if (m.unit === 'reps') check(est.volume[i] <= m.reps.max * 10 * Math.max(1, w.duration / 15), `${it.id} total volume ${Math.round(est.volume[i])} unreasonable`);
  });

  const extra = ms.filter((m) => !required.has(m.id));
  extra.forEach((m) => {
    check(m.stimuli.includes(w.stimulus), `${m.id} picked for ${w.stimulus} but not suited`);
    check(m.formats.includes(w.format), `${m.id} picked for ${w.format} but not suited`);
    check(LEVEL[m.minLevel] <= LEVEL[w.difficulty] && LEVEL[m.maxLevel ?? 'advanced'] >= LEVEL[w.difficulty], `${m.id} picked for ${w.difficulty}`);
  });
  for (let i = 0; i < ms.length; i++) {
    for (let j = i + 1; j < ms.length; j++) {
      const a = ms[i], b = ms[j];
      const same = a.equipment.join() === b.equipment.join() && a.patterns.primary.join() === b.patterns.primary.join();
      if (!required.has(a.id) || !required.has(b.id)) check(!same, `redundant pair ${a.id} + ${b.id}`);
    }
  }
  if (required.size === 0) {
    check(ms.some((m) => m.modality !== 'M'), 'workout is only monostructural');
    if (w.stimulus === 'sprint') check(ms.length <= 3, `sprint with ${ms.length} movements`);
  }
  if (w.stimulus === 'sprint' && NO_REST_KINDS.includes(w.scheme.kind)) check(w.duration <= 12, `sprint runs ${w.duration} min without rest as ${w.scheme.kind}`);

  w.items.forEach((it) => {
    const sprint = w.stimulus === 'sprint';
    if (it.unit === 'cal') {
      check(amounts(it).every((a) => a >= (sprint ? 5 : 10)), `${it.id} cardio too short: ${it.amount} cal`);
      check(amounts(it).every((a) => (a <= 30 ? a % 5 === 0 : a % 10 === 0)), `${it.id} calories not rounded: ${it.amount}`);
    }
    if (it.unit === 'm') {
      check(amounts(it).every((a) => [100, 200, 400, 800].includes(a)), `${it.id} distance not rounded: ${it.amount}`);
      check(amounts(it).every((a) => a >= (sprint ? 100 : 200)), `${it.id} run too short: ${it.amount} m`);
    }
  });

  const d = W.describe(w);
  check(typeof w.summary === 'string' && /^[A-Z].*\.$/.test(w.summary) && w.summary.split('. ').length === 1, `summary not one sentence: ${w.summary}`);
  const shown = [d.title, d.detail, w.summary, ...d.lines.map((l) => `${l.label} ${l.amount} ${l.name}`)].join(' | ');
  check(!/\d\s*(s|sec|seconds|kg|lb)\b|score/i.test(shown), `UI text shows internals: ${shown}`);
  return w;
}

let seedCounter = 1;
for (const format of FORMATS) {
  for (const duration of DURATIONS) {
    for (const stimulus of STIMULI) {
      for (const difficulty of DIFFICULTIES) {
        for (const [setName, set] of Object.entries(EQUIPMENT_SETS)) {
          for (let s = 0; s < SEEDS_PER_CELL; s++) {
            const seed = seedCounter++;
            const rng = mulberry32(seed * 7919);
            const base = { format, duration, stimulus, difficulty, ...set };
            const eligible = W.MOVEMENTS.filter((m) => usable(m, set));
            const pickFrom = (xs, n) => Array.from({ length: n }, () => xs[Math.floor(rng() * xs.length)]).filter(Boolean);

            const plain = run(base, {}, seed);
            stats.generated++;
            const w = validate(plain, base, [], seed);
            const feasible = eligible.length >= 2;
            if (!feasible) {
              if (plain.ok) fail({ seed, prefs: base, locked: [] }, `expected failure for ${setName}`);
              else stats.expectedFailures++;
              continue;
            }
            if (!plain.ok) fail({ seed, prefs: base, locked: [] }, `feasible prefs failed: ${plain.reason}`);
            if (!w) continue;
            stats.ok++;
            stats.byFormat[w.format] = (stats.byFormat[w.format] ?? 0) + 1;
            stats.byStructure[w.structure] = (stats.byStructure[w.structure] ?? 0) + 1;
            samples.push({ setName, w });

            const again = run(base, {}, seed);
            if (!isDeepStrictEqual(again.workout, w)) fail({ seed, prefs: base, locked: [] }, 'same seed gave a different workout');

            // Generate WOD with locks: lock 1-2 movements of the shown workout and regenerate.
            const locked = [...new Set(pickFrom(w.items.map((it) => it.id), 1 + Math.floor(rng() * 2)))];
            const relock = run(base, { locked }, seed + 100000);
            stats.generated++;
            validate(relock, base, locked, seed + 100000);
            if (!relock.ok) fail({ seed: seed + 100000, prefs: base, locked }, `regenerating around locks failed: ${relock.reason}`);
            else stats.ok++;

            // Random include/exclude picks; includes come from usable movements so the prefs stay feasible.
            const picks = {
              ...base,
              include: [...new Set(pickFrom(eligible.map((m) => m.id), Math.floor(rng() * 3)))],
              exclude: [...new Set(pickFrom(W.MOVEMENTS.map((m) => m.id), Math.floor(rng() * 4)))],
            };
            picks.exclude = picks.exclude.filter((id) => !picks.include.includes(id));
            const picked = run(picks, {}, seed + 200000);
            stats.generated++;
            validate(picked, picks, [], seed + 200000);
            if (picked.ok) stats.ok++;
            else stats.pickFailures++;
          }
        }
      }
    }
  }
}

const IMPOSSIBLE = [
  [{ include: ['thruster'], exclude: ['thruster'] }, {}],
  [{ equipment: [], bodyweight: false }, {}],
  [{ equipment: ['dumbbell'], include: ['thruster'] }, {}],
  [{ equipment: ['barbell'], bodyweight: false, include: ['push-up'] }, {}],
  [{ include: ['no-such-move'] }, {}],
  [{ equipment: [], bodyweight: true }, { locked: ['thruster'] }],
  [{ include: ['thruster', 'pull-up', 'row', 'burpee', 'box-jump', 'wall-ball', 'kb-swing'] }, {}],
  [{ format: 'emom', include: ['thruster', 'pull-up', 'row', 'burpee', 'box-jump'] }, {}],
  [{ format: 'tabata' }, {}],
  [{ duration: 'long' }, {}],
  [{ equipment: 'barbell' }, {}],
];
IMPOSSIBLE.forEach(([prefs, opts], i) => {
  const res = run(prefs, opts, 900000 + i);
  stats.generated++;
  const info = { seed: 900000 + i, prefs, locked: opts.locked ?? [] };
  if (res.threw) fail(info, `impossible prefs threw: ${res.threw.message}`);
  else if (res.ok) fail(info, 'impossible prefs produced a workout');
  else if (typeof res.reason !== 'string' || !res.reason) fail(info, 'impossible prefs gave no reason');
  else stats.expectedFailures++;
});

const defaults = W.generate({});
if (!defaults.ok) fail({ seed: 'Math.random', prefs: {}, locked: [] }, `generate({}) failed: ${defaults.reason}`);
const thrusterPullUp = W.generate({ equipment: ['barbell', 'pullup-bar'], bodyweight: false, include: ['thruster', 'pull-up'] }, { rng: mulberry32(42) });
if (!thrusterPullUp.ok || thrusterPullUp.workout.items.map((it) => it.id).sort().join() !== 'pull-up,thruster') {
  fail({ seed: 42, prefs: { include: ['thruster', 'pull-up'] }, locked: [] }, `thruster + pull-up couplet expected, got ${JSON.stringify(thrusterPullUp)}`);
}

for (const duration of [20, 30]) {
  for (const difficulty of DIFFICULTIES) {
    const prefs = { format: 'fortime', duration, stimulus: 'sprint', difficulty, equipment: ALL_EQUIPMENT, bodyweight: true };
    const res = run(prefs, {}, 700000 + duration);
    stats.generated++;
    const w = validate(res, prefs, [], 700000 + duration);
    const d = w && W.describe(w);
    if (!w || w.scheme.kind !== 'sets' || w.scheme.rest < 1 || !/^\d+ Sets For Time$/.test(d.title)) {
      fail({ seed: 700000 + duration, prefs, locked: [] }, `sprint for time ${duration} min not rest-based sets: ${JSON.stringify(w?.scheme ?? res.reason)}`);
    } else stats.ok++;
  }
}

// Distribution at default settings (full gym, Intermediate): what an athlete sees across many sessions.
const DIST_N = 600;
const share = (ws, f) => ws.filter(f).length / ws.length;
const pct = (x) => `${(x * 100).toFixed(1)}%`;
const moves = (w) => w.items.map((it) => BY_ID.get(it.id));
const batch = (prefs, n, seed0) => Array.from({ length: n }, (_, i) => {
  const full = { format: 'random', duration: null, difficulty: 'intermediate', ...EQUIPMENT_SETS['full gym'], ...prefs };
  stats.generated++;
  const w = validate(run(full, {}, seed0 + i), full, [], seed0 + i);
  if (w) stats.ok++;
  else fail({ seed: seed0 + i, prefs: full, locked: [] }, 'default-settings generation failed');
  return w;
}).filter(Boolean);
const distInfo = (stimulus) => ({ seed: 'distribution', prefs: { stimulus }, locked: [] });
const lifts = (w) => moves(w).some((m) => m.modality === 'W');
const barbell = (w) => moves(w).some((m) => m.modality === 'W' && m.equipment.includes('barbell'));
const WL_MIN = { balanced: 0.7, endurance: 0.7, sprint: 0.7, engine: 0.35 };
const dist = [];
STIMULI.forEach((stimulus, k) => {
  const ws = batch({ stimulus }, DIST_N, 400000 + k * DIST_N);
  const floor = W.STIMULI[stimulus].cardioFloor.cal;
  const cals = ws.flatMap((w) => w.items.filter((it) => it.unit === 'cal').flatMap(amounts));
  const row = { stimulus, weightlifting: share(ws, lifts), barbell: share(ws, barbell), calFloor: cals.filter((a) => a === floor).length / cals.length };
  dist.push(row);
  if (row.weightlifting < WL_MIN[stimulus]) fail(distInfo(stimulus), `${stimulus}: weightlifting in ${pct(row.weightlifting)} of workouts, want at least ${pct(WL_MIN[stimulus])}`);
  // A Sprint effort is meant to be that short, so its cardio rightly sits on the floor.
  const topCal = Math.max(...Object.values(cals.reduce((n, c) => ({ ...n, [c]: (n[c] ?? 0) + 1 }), {}))) / cals.length;
  if (stimulus !== 'sprint' && topCal > 0.5) fail(distInfo(stimulus), `${stimulus}: one calorie value is ${pct(topCal)} of calorie prescriptions, want at most 50%`);
  if (stimulus !== 'sprint' && row.calFloor > 0.4) fail(distInfo(stimulus), `${stimulus}: ${pct(row.calFloor)} of calorie prescriptions sit on the ${floor} cal floor, want at most 40%`);
  if (stimulus !== 'balanced') return;
  if (row.barbell < 0.35) fail(distInfo(stimulus), `balanced: barbell in ${pct(row.barbell)} of workouts, want at least 35%`);
  const pool = W.MOVEMENTS.filter((m) => LEVEL[m.minLevel] <= 1 && LEVEL[m.maxLevel ?? 'advanced'] >= 1 && m.stimuli.includes('balanced'));
  const rare = pool.map((m) => [m.id, share(ws, (w) => w.items.some((it) => it.id === m.id))]).filter(([, x]) => x < 0.01);
  row.rare = rare.length;
  rare.forEach(([id, x]) => fail(distInfo(stimulus), `balanced: ${id} in ${pct(x)} of workouts, want at least 1%`));
});
// Only stimuli that run 25 to 30 minutes without rest; a long Sprint is sets with rest.
const LONG_N = 100;
const couplets = [];
STIMULI.filter((stimulus) => (W.STIMULI[stimulus].maxContinuous ?? Infinity) >= 25).forEach((stimulus, k) => DIFFICULTIES.forEach((difficulty, d) => {
  const ws = [25, 30].flatMap((duration, t) => batch({ format: 'fortime', duration, stimulus, difficulty }, LONG_N, 600000 + (k * 6 + d * 2 + t) * LONG_N));
  const x = share(ws, (w) => w.structure === 'couplet');
  couplets.push(`${stimulus} ${difficulty} ${pct(x)}`);
  if (x > 0.35) fail({ seed: 'distribution', prefs: { format: 'fortime', duration: '25-30', stimulus, difficulty }, locked: [] }, `${stimulus} ${difficulty}: couplets are ${pct(x)} of 25-30 min For Time, want at most 35%`);
}));

const sampleArg = process.argv.indexOf('--samples');
if (sampleArg !== -1) {
  const n = Number(process.argv[sampleArg + 1] ?? 20);
  const rng = mulberry32(2024);
  const shuffled = samples.map((x) => [rng(), x]).sort((a, b) => a[0] - b[0]).map(([, x]) => x);
  for (let i = 0; i < Math.min(n, shuffled.length); i++) {
    const { setName, w } = shuffled[i];
    const d = W.describe(w);
    console.log(`\n#${i + 1}  ${W.STIMULI[w.stimulus].name} · ${W.DIFFICULTY[w.difficulty].name} · ${setName}`);
    console.log(`${d.title}  (${d.detail})`);
    d.lines.forEach((l) => console.log(`  ${l.label ? `${l.label}: ` : ''}${l.amount} ${l.name}`));
    console.log(`  ${w.summary}`);
  }
  console.log('');
}

for (const f of failures.slice(0, 40)) {
  console.log(`FAIL ${f.message}\n  seed=${f.seed} locked=${JSON.stringify(f.locked)} prefs=${JSON.stringify(f.prefs)}`);
}
if (failures.length > 40) {
  const kinds = new Map();
  for (const f of failures) {
    const kind = f.message.replace(/\d+/g, 'N').slice(0, 90);
    kinds.set(kind, (kinds.get(kind) ?? 0) + 1);
  }
  console.log(`... and ${failures.length - 40} more. All failures by kind:`);
  for (const [kind, n] of [...kinds].sort((a, b) => b[1] - a[1])) console.log(`  ${n}x ${kind}`);
}
console.log(`most push/pull gymnastics reps: ${JSON.stringify(Object.fromEntries(Object.entries(stats.maxPushPull).map(([k, v]) => [k, Math.round(v)])))}`);
console.log(`most muscle-up-class reps: ${Math.round(stats.maxHighSkill)}, most double-unders: ${Math.round(stats.maxDoubleUnders)}`);
dist.forEach((r) => console.log(`distribution ${r.stimulus}: weightlifting ${pct(r.weightlifting)}, barbell ${pct(r.barbell)}, cal on floor ${pct(r.calFloor)}${r.rare === undefined ? '' : `, movements under 1%: ${r.rare}`}`));
console.log(`couplets in 25-30 min For Time: ${couplets.join(', ')}`);
console.log(`structures: ${JSON.stringify(stats.byStructure)}`);
console.log(`formats: ${JSON.stringify(stats.byFormat)}`);
console.log(`${failures.length ? 'FAILED' : 'PASSED'}: ${stats.generated} generations, ${stats.ok} workouts validated, ${stats.expectedFailures} expected rejections, ${stats.pickFailures} random-pick rejections, ${failures.length} failures`);
process.exit(failures.length ? 1 : 0);
