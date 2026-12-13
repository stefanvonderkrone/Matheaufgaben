import { SeededRandom } from './utils/random_generator.ts';

export type Frac = { readonly n: number; readonly d: number };

export type RuleTask =
  | { readonly kind: 'a+b·(c+d)'; readonly a: number; readonly b: number; readonly c: number; readonly d: number; readonly result: number }
  | { readonly kind: '(a−b)·(c+d)'; readonly a: number; readonly b: number; readonly c: number; readonly d: number; readonly result: number }
  | { readonly kind: 'a+b:c·d'; readonly a: number; readonly b: number; readonly c: number; readonly d: number; readonly result: number }
  | { readonly kind: '(a+b):c+d'; readonly a: number; readonly b: number; readonly c: number; readonly d: number; readonly result: number };

export type Person = { readonly name: string; readonly pronoun: 'er' | 'sie' };

export type SeedStory = {
  readonly kind: 'saatgut';
  readonly person: Person;
  readonly tomato: { readonly bags: number; readonly seeds: number };
  readonly potato: { readonly bags: number; readonly seeds: number };
  readonly flower: { readonly bags: number; readonly seeds: number };
  readonly lost: number;
  readonly left: number;
  readonly potatoBags: number;
  readonly flowerBags: number;
};

export type PaperStory = {
  readonly kind: 'bastelpapier';
  readonly person: Person;
  readonly packs: number;
  readonly sheetsPerPack: number;
  readonly preparation: number;
  readonly afternoon: number;
  readonly left: number;
  readonly halfPacks: number;
  readonly leftAfterHalfPacks: number;
};

export type Klassenarbeit1 = {
  readonly rechnen: {
    readonly add: { readonly a: number; readonly b: number; readonly result: number };
    readonly sub: { readonly a: number; readonly b: number; readonly result: number };
    readonly mul: { readonly a: number; readonly b: number; readonly result: number };
    readonly div: { readonly a: number; readonly b: number; readonly result: number };
    readonly powers: readonly { readonly base: number; readonly exp: number; readonly result: number }[];
    readonly rules: readonly [RuleTask, RuleTask];
  };
  readonly sach: {
    readonly seats: { readonly place: 'bus' | 'kino'; readonly total: number; readonly taken: number; readonly free: number };
    readonly story: SeedStory | PaperStory;
  };
  readonly brueche: {
    readonly numberLine: { readonly unit: number; readonly fracs: readonly Frac[] };
    readonly reduce: readonly { readonly frac: Frac; readonly by: number; readonly result: Frac }[];
    readonly equal: { readonly first: Frac; readonly second: Frac };
    readonly add: readonly { readonly d: number; readonly a: number; readonly b: number; readonly result: Frac }[];
    readonly middle: {
      readonly left: Frac;
      readonly right: Frac;
      readonly claim: Frac;
      readonly denominator: number;
      readonly result: Frac;
      readonly unit: number;
    };
  };
};

const PEOPLE: readonly Person[] = [
  { name: 'Jonathan', pronoun: 'er' },
  { name: 'Leon', pronoun: 'er' },
  { name: 'Ben', pronoun: 'er' },
  { name: 'Noah', pronoun: 'er' },
  { name: 'Emilia', pronoun: 'sie' },
  { name: 'Mia', pronoun: 'sie' },
  { name: 'Lea', pronoun: 'sie' },
  { name: 'Sophie', pronoun: 'sie' },
];

export function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

export function lcm(a: number, b: number): number {
  return (a / gcd(a, b)) * b;
}

export function reduced(n: number, d: number): Frac {
  const g = gcd(n, d);
  return { n: n / g, d: d / g };
}

function pick<T>(rng: SeededRandom, items: readonly T[]): T {
  return items[rng.nextInt(0, items.length - 1)];
}

function retry<T>(build: () => T | null): T {
  for (let i = 0; i < 1000; i++) {
    const value = build();
    if (value !== null) return value;
  }
  throw new Error('Keine gültige Aufgabe gefunden');
}

function rechnen(rng: SeededRandom): Klassenarbeit1['rechnen'] {
  const addA = rng.nextInt(120, 899);
  const addB = rng.nextInt(120, 899);
  const subA = rng.nextInt(400, 999);
  const subB = rng.nextInt(110, subA - 60);
  const mulA = rng.nextInt(13, 98);
  const mulB = rng.nextInt(13, 98);
  const divisor = rng.nextInt(3, 9);
  const quotient = rng.nextInt(Math.ceil(1000 / divisor), 999);

  const powers = [
    { base: 2, exp: rng.nextInt(3, 6) },
    { base: rng.nextInt(3, 5), exp: 3 },
    { base: rng.nextInt(11, 15), exp: 2 },
    { base: rng.nextInt(16, 20), exp: 2 },
  ].map((p) => ({ ...p, result: p.base ** p.exp }));

  const first: RuleTask =
    rng.next() < 0.5
      ? (() => {
          const a = rng.nextInt(20, 99);
          const b = rng.nextInt(3, 19);
          const c = rng.nextInt(3, 19);
          const d = rng.nextInt(3, 19);
          return { kind: 'a+b·(c+d)', a, b, c, d, result: a + b * (c + d) } as const;
        })()
      : (() => {
          const a = rng.nextInt(15, 60);
          const b = rng.nextInt(3, a - 3);
          const c = rng.nextInt(5, 40);
          const d = rng.nextInt(5, 40);
          return { kind: '(a−b)·(c+d)', a, b, c, d, result: (a - b) * (c + d) } as const;
        })();

  const second: RuleTask =
    rng.next() < 0.5
      ? retry(() => {
          const a = rng.nextInt(10, 90);
          const c = rng.nextInt(2, 9);
          const b = c * rng.nextInt(2, 12);
          const d = rng.nextInt(2, 9);
          if (d === c || b === a) return null;
          return { kind: 'a+b:c·d', a, b, c, d, result: a + (b / c) * d } as const;
        })
      : (() => {
          const c = rng.nextInt(2, 9);
          const sum = c * rng.nextInt(4, 15);
          const a = rng.nextInt(2, sum - 2);
          const d = rng.nextInt(2, 30);
          return { kind: '(a+b):c+d', a, b: sum - a, c, d, result: sum / c + d } as const;
        })();

  return {
    add: { a: addA, b: addB, result: addA + addB },
    sub: { a: subA, b: subB, result: subA - subB },
    mul: { a: mulA, b: mulB, result: mulA * mulB },
    div: { a: divisor * quotient, b: divisor, result: quotient },
    powers,
    rules: [first, second],
  };
}

function seedStory(rng: SeededRandom, person: Person): SeedStory {
  return retry(() => {
    const tomato = { bags: rng.nextInt(2, 6), seeds: rng.nextInt(12, 30) };
    const potato = { bags: rng.nextInt(3, 9), seeds: rng.nextInt(4, 9) };
    const flower = { bags: rng.nextInt(2, 4), seeds: rng.nextInt(20, 40) };
    const total = tomato.bags * tomato.seeds + potato.bags * potato.seeds + flower.bags * flower.seeds;
    const lost = rng.nextInt(10, 40);
    const tomatoSeeds = tomato.bags * tomato.seeds;
    if (tomato.bags === potato.bags || potato.bags === flower.bags || tomato.bags === flower.bags) return null;
    if ((2 * tomatoSeeds) % potato.seeds === 0 || (4 * tomatoSeeds) % flower.seeds === 0) return null;
    return {
      kind: 'saatgut',
      person,
      tomato,
      potato,
      flower,
      lost,
      left: total - lost,
      potatoBags: Math.ceil((2 * tomatoSeeds) / potato.seeds),
      flowerBags: Math.ceil((4 * tomatoSeeds) / flower.seeds),
    };
  });
}

function paperStory(rng: SeededRandom, person: Person): PaperStory {
  return retry(() => {
    const packs = rng.nextInt(5, 9);
    const sheetsPerPack = 2 * rng.nextInt(12, 25);
    const preparation = rng.nextInt(8, 30);
    const halfPacks = rng.nextInt(2, Math.min(4, packs - 1));
    const afternoon = rng.nextInt(40, packs * sheetsPerPack);
    const left = packs * sheetsPerPack - preparation - afternoon;
    const leftAfterHalfPacks = left - halfPacks * (sheetsPerPack / 2);
    if (leftAfterHalfPacks < 5) return null;
    return {
      kind: 'bastelpapier',
      person,
      packs,
      sheetsPerPack,
      preparation,
      afternoon,
      left,
      halfPacks,
      leftAfterHalfPacks,
    };
  });
}

function sach(rng: SeededRandom): Klassenarbeit1['sach'] {
  const total = rng.nextInt(40, 95);
  const taken = rng.nextInt(15, total - 5);
  const place = rng.next() < 0.5 ? 'bus' : 'kino';
  const person = pick(rng, PEOPLE);
  const story = rng.next() < 0.5 ? seedStory(rng, person) : paperStory(rng, person);
  return { seats: { place, total, taken, free: total - taken }, story };
}

const LINE_UNITS = [4, 6, 8, 10, 12] as const;

function properFraction(rng: SeededRandom, denominators: readonly number[]): Frac {
  return retry(() => {
    const d = pick(rng, denominators);
    const n = rng.nextInt(1, d - 1);
    return gcd(n, d) === 1 ? { n, d } : null;
  });
}

function numberLine(rng: SeededRandom): Klassenarbeit1['brueche']['numberLine'] {
  return retry(() => {
    const unit = pick(rng, LINE_UNITS);
    const denominators = Array.from({ length: unit - 1 }, (_, i) => i + 2).filter((d) => unit % d === 0);
    const small = [properFraction(rng, denominators), properFraction(rng, denominators)];
    const bigD = pick(rng, denominators);
    const bigN = rng.nextInt(bigD + 1, 2 * bigD - 1);
    if (gcd(bigN, bigD) !== 1) return null;
    const fracs = [...small, { n: bigN, d: bigD }];
    if (small[0].n * small[1].d === small[1].n * small[0].d) return null;
    if (fracs.reduce((acc, f) => lcm(acc, f.d), 1) !== unit) return null;
    for (let i = fracs.length - 1; i > 0; i--) {
      const j = rng.nextInt(0, i);
      [fracs[i], fracs[j]] = [fracs[j], fracs[i]];
    }
    return { unit, fracs };
  });
}

function reduceTask(rng: SeededRandom): Klassenarbeit1['brueche']['reduce'][number] {
  return retry(() => {
    const result = properFraction(rng, Array.from({ length: 18 }, (_, i) => i + 3));
    const by = rng.nextInt(2, 12);
    if (result.d * by > 100) return null;
    return { frac: { n: result.n * by, d: result.d * by }, by, result };
  });
}

function addTask(rng: SeededRandom, minD: number, maxD: number): Klassenarbeit1['brueche']['add'][number] {
  return retry(() => {
    const d = rng.nextInt(minD, maxD);
    const a = rng.nextInt(1, d - 2);
    const b = rng.nextInt(1, d - 1 - a);
    return { d, a, b, result: reduced(a + b, d) };
  });
}

function middle(rng: SeededRandom): Klassenarbeit1['brueche']['middle'] {
  return retry(() => {
    const left = properFraction(rng, [2, 3, 4, 5, 6]);
    const right = properFraction(rng, [2, 3, 4, 5, 6]);
    const l = lcm(left.d, right.d);
    if (l > 6) return null;
    const leftN = (left.n * l) / left.d;
    const rightN = (right.n * l) / right.d;
    if (rightN - leftN < 1) return null;
    const denominator = (rightN - leftN) % 2 === 0 ? l : 2 * l;
    const result = reduced(((leftN + rightN) * denominator) / l / 2, denominator);
    if (left.d === right.d) return null;
    const claim = reduced(left.n + right.n, left.d + right.d);
    const unit = lcm(l, claim.d);
    if (unit > 24) return null;
    const at = (f: Frac) => (f.n * unit) / f.d;
    if (at(claim) <= at(left) || at(claim) >= at(right)) return null;
    if (at(claim) === at(result)) return null;
    return { left, right, claim, denominator, result, unit };
  });
}

function brueche(rng: SeededRandom): Klassenarbeit1['brueche'] {
  const first = properFraction(rng, [2, 3, 4, 5, 6]);
  const by = rng.nextInt(2, Math.floor(12 / first.d));
  const second = { n: first.n * by, d: first.d * by };
  const reduce = retry(() => {
    const pair = [reduceTask(rng), reduceTask(rng)];
    return pair[0].frac.d === pair[1].frac.d ? null : pair;
  });
  return {
    numberLine: numberLine(rng),
    reduce,
    equal: rng.next() < 0.5 ? { first, second } : { first: second, second: first },
    add: [addTask(rng, 3, 9), addTask(rng, 8, 12)],
    middle: middle(rng),
  };
}

export function generateKlassenarbeit1(seed: number): Klassenarbeit1 {
  const rng = new SeededRandom(seed);
  return { rechnen: rechnen(rng), sach: sach(rng), brueche: brueche(rng) };
}

function assert(condition: boolean, seed: number, message: string): void {
  if (!condition) throw new Error(`Klassenarbeit 1, Seed ${seed}: ${message}`);
}

const isNatural = (value: number) => Number.isSafeInteger(value) && value > 0;
const isReduced = (f: Frac) => isNatural(f.n) && isNatural(f.d) && gcd(f.n, f.d) === 1;
const sameValue = (a: Frac, b: Frac) => a.n * b.d === b.n * a.d;

function checkRule(task: RuleTask, seed: number): void {
  const { a, b, c, d } = task;
  [a, b, c, d].forEach((value) => assert(isNatural(value), seed, `${task.kind}: keine natürliche Zahl`));
  let expected: number;
  switch (task.kind) {
    case 'a+b·(c+d)':
      expected = a + b * (c + d);
      break;
    case '(a−b)·(c+d)':
      assert(a > b, seed, '(a−b) ist nicht positiv');
      expected = (a - b) * (c + d);
      break;
    case 'a+b:c·d':
      assert(b % c === 0, seed, 'b:c geht nicht auf');
      assert((b / c) * d !== b / (c * d), seed, 'b:c·d und b:(c·d) sind gleich');
      expected = a + (b / c) * d;
      break;
    case '(a+b):c+d':
      assert((a + b) % c === 0, seed, '(a+b):c geht nicht auf');
      expected = (a + b) / c + d;
      break;
  }
  assert(task.result === expected && isNatural(expected), seed, `${task.kind}: falsches Ergebnis`);
}

function checkSeed(seed: number): void {
  const { rechnen: r, sach: s, brueche: b } = generateKlassenarbeit1(seed);

  assert(r.add.result === r.add.a + r.add.b, seed, 'Addition');
  assert(r.sub.a - r.sub.b === r.sub.result && r.sub.result > 0, seed, 'Subtraktion');
  assert(r.mul.result === r.mul.a * r.mul.b, seed, 'Multiplikation');
  assert(r.div.a >= 1000 && r.div.a <= 9999, seed, 'Dividend ist nicht vierstellig');
  assert(r.div.b >= 2 && r.div.b <= 9, seed, 'Divisor ist nicht einstellig');
  assert(r.div.a % r.div.b === 0 && r.div.a / r.div.b === r.div.result, seed, 'Division geht nicht auf');
  r.powers.forEach((p) => {
    let product = 1;
    for (let i = 0; i < p.exp; i++) product *= p.base;
    assert(product === p.result, seed, 'Potenz');
  });
  r.rules.forEach((task) => checkRule(task, seed));

  assert(s.seats.free === s.seats.total - s.seats.taken && s.seats.free > 0, seed, 'freie Plätze');
  const story = s.story;
  if (story.kind === 'saatgut') {
    const tomatoes = story.tomato.bags * story.tomato.seeds;
    const all = tomatoes + story.potato.bags * story.potato.seeds + story.flower.bags * story.flower.seeds;
    assert(story.left === all - story.lost && story.left > 0, seed, 'Saatgut: Rest');
    const potatoSeeds = 2 * tomatoes;
    const flowerSeeds = 2 * potatoSeeds;
    assert(story.potatoBags * story.potato.seeds >= potatoSeeds, seed, 'Saatgut: zu wenig Kartoffeltüten');
    assert((story.potatoBags - 1) * story.potato.seeds < potatoSeeds, seed, 'Saatgut: zu viele Kartoffeltüten');
    assert(story.flowerBags * story.flower.seeds >= flowerSeeds, seed, 'Saatgut: zu wenig Blumentüten');
    assert((story.flowerBags - 1) * story.flower.seeds < flowerSeeds, seed, 'Saatgut: zu viele Blumentüten');
  } else {
    const used = story.preparation + story.afternoon;
    assert(story.left === story.packs * story.sheetsPerPack - used && story.left > 0, seed, 'Bastelpapier: Rest');
    assert(story.sheetsPerPack % 2 === 0, seed, 'Bastelpapier: halbe Packung ist keine ganze Zahl');
    assert(story.halfPacks < story.packs, seed, 'Bastelpapier: zu viele halbe Packungen');
    const real = (story.packs - story.halfPacks) * story.sheetsPerPack + story.halfPacks * (story.sheetsPerPack / 2);
    assert(story.leftAfterHalfPacks === real - used && story.leftAfterHalfPacks > 0, seed, 'Bastelpapier: Rest mit halben Packungen');
  }

  const line = b.numberLine;
  assert(line.fracs.length === 3, seed, 'Zahlenstrahl: nicht drei Brüche');
  line.fracs.forEach((f) => {
    assert(isReduced(f), seed, 'Zahlenstrahl: Bruch nicht gekürzt');
    assert(line.unit % f.d === 0, seed, 'Zahlenstrahl: Bruch liegt nicht auf einem Strich');
    assert(f.n < 2 * f.d && f.n % f.d !== 0, seed, 'Zahlenstrahl: Bruch liegt nicht zwischen den Strichen 0 und 2');
  });
  assert(line.fracs.filter((f) => f.n > f.d).length === 1, seed, 'Zahlenstrahl: nicht genau ein unechter Bruch');
  assert(new Set(line.fracs.map((f) => f.n / f.d)).size === 3, seed, 'Zahlenstrahl: doppelter Wert');

  b.reduce.forEach((task) => {
    assert(task.frac.n % task.by === 0 && task.frac.d % task.by === 0, seed, 'Kürzen: Zahl teilt nicht');
    assert(task.by === gcd(task.frac.n, task.frac.d), seed, 'Kürzen: nicht vollständig');
    assert(task.result.n * task.by === task.frac.n && task.result.d * task.by === task.frac.d, seed, 'Kürzen: falsches Ergebnis');
    assert(isReduced(task.result) && task.result.n < task.result.d, seed, 'Kürzen: Ergebnis nicht gekürzt');
  });

  assert(sameValue(b.equal.first, b.equal.second), seed, 'Gleiche Brüche: Werte verschieden');
  assert(b.equal.first.d !== b.equal.second.d, seed, 'Gleiche Brüche: gleicher Nenner');
  assert(Math.max(b.equal.first.d, b.equal.second.d) <= 12, seed, 'Gleiche Brüche: Nenner zu groß');

  b.add.forEach((task) => {
    const sum = task.a + task.b;
    assert(sum < task.d, seed, 'Addition von Brüchen: Summe ist nicht kleiner als 1');
    assert(isReduced(task.result) && sameValue(task.result, { n: sum, d: task.d }), seed, 'Addition von Brüchen');
  });

  const m = b.middle;
  [m.left, m.right, m.claim, m.result].forEach((f) => assert(isReduced(f), seed, 'Mitte: Bruch nicht gekürzt'));
  assert(m.result.n * 2 * m.left.d * m.right.d === m.result.d * (m.left.n * m.right.d + m.right.n * m.left.d), seed, 'Mitte: falsche Mitte');
  assert(m.denominator % m.left.d === 0 && m.denominator % m.right.d === 0, seed, 'Mitte: kein gemeinsamer Nenner');
  assert((m.result.n * m.denominator) % m.result.d === 0, seed, 'Mitte: liegt nicht auf dem gemeinsamen Nenner');
  assert(m.left.n * m.claim.d < m.claim.n * m.left.d && m.claim.n * m.right.d < m.right.n * m.claim.d, seed, 'Mitte: Behauptung liegt nicht dazwischen');
  assert(!sameValue(m.claim, m.result), seed, 'Mitte: Behauptung ist wahr');
  [m.left, m.right, m.claim].forEach((f) => assert(m.unit % f.d === 0, seed, 'Mitte: Bruch liegt nicht auf einem Strich'));
}

export function checkKlassenarbeit1(seeds = 2000): void {
  for (let seed = 0; seed < seeds; seed++) checkSeed(seed);
  checkSeed(12345);
}
