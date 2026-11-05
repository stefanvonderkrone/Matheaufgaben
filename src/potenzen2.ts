import { SeededRandom } from './utils/random_generator.ts';

export type Cardinal = number & { readonly __cardinal: 'Cardinal' };

type Eight<T> = readonly [T, T, T, T, T, T, T, T];
type Twelve<T> = readonly [T, T, T, T, T, T, T, T, T, T, T, T];
type Block<Title extends string, Lines extends readonly string[]> = {
  readonly title: Title;
  readonly lines: Lines;
};

type Potenzen2Blocks = readonly [
  Block<'Schreibe als Zehnerpotenz', Eight<string>>,
  Block<'Schreibe mithilfe von Zehnerpotenzen', Eight<string>>,
  Block<'Schreibe ohne Zehnerpotenz', Twelve<string>>,
  Block<'Schreibe die Zahl in Worten', Twelve<string>>,
];

export type Potenzen2Block = Potenzen2Blocks[number];

const MAX_CARDINAL = 10 ** 15;

const WORDS = {
  ones: ['', 'ein', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun'],
  one: 'eins',
  teens: ['zehn', 'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn'],
  tens: ['', '', 'zwanzig', 'dreißig', 'vierzig', 'fünfzig', 'sechzig', 'siebzig', 'achtzig', 'neunzig'],
  and: 'und',
  hundred: 'hundert',
  thousand: { value: 1000, word: 'tausend', many: 'Tausend' },
  scales: [
    { value: 10 ** 15, one: 'eine Billiarde', many: 'Billiarden' },
    { value: 10 ** 12, one: 'eine Billion', many: 'Billionen' },
    { value: 10 ** 9, one: 'eine Milliarde', many: 'Milliarden' },
    { value: 10 ** 6, one: 'eine Million', many: 'Millionen' },
  ],
} as const;

type Scale = (typeof WORDS.scales)[number];

const MIXED_SCALES = [...WORDS.scales, WORDS.thousand];

const SUPERSCRIPT = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const POWER_LINE = new RegExp(`^(?:(\\d+)·)?10([${SUPERSCRIPT}]*)$`);

function isCardinal(value: number): value is Cardinal {
  return Number.isSafeInteger(value) && value >= 1 && value <= MAX_CARDINAL;
}

function cardinal(value: number): Cardinal {
  if (!isCardinal(value)) throw new Error(`Keine ganze Zahl von 1 bis 10^15: ${value}`);
  return value;
}

function canonical(value: Cardinal): { mantissa: number; exponent: number } {
  let mantissa: number = value;
  let exponent = 0;
  while (mantissa % 10 === 0) {
    mantissa /= 10;
    exponent += 1;
  }
  return { mantissa, exponent };
}

type TriplePlace = 'alone' | 'beforeThousand' | 'afterThousand';

function spellTriple(value: number, place: TriplePlace): string {
  const hundreds = Math.floor(value / 100);
  const tens = Math.floor(value / 10) % 10;
  const ones = value % 10;
  const head =
    hundreds === 0
      ? ''
      : hundreds === 1 && place !== 'afterThousand'
        ? WORDS.hundred
        : WORDS.ones[hundreds] + WORDS.hundred;
  if (tens === 1) return head + WORDS.teens[ones];
  if (tens === 0) return head + (ones === 1 && place !== 'beforeThousand' ? WORDS.one : WORDS.ones[ones]);
  return head + (ones === 0 ? '' : WORDS.ones[ones] + WORDS.and) + WORDS.tens[tens];
}

function spellBelowMillion(value: number): string {
  const thousands = Math.floor(value / WORDS.thousand.value);
  if (thousands === 0) return spellTriple(value, 'alone');
  return (
    spellTriple(thousands, 'beforeThousand') +
    WORDS.thousand.word +
    spellTriple(value % WORDS.thousand.value, 'afterThousand')
  );
}

function spellSegment(count: number, scale: Scale): string {
  return count === 1 ? scale.one : `${spellTriple(count, 'alone')} ${scale.many}`;
}

function writeWords(value: Cardinal): string {
  const parts: string[] = [];
  let rest: number = value;
  for (const scale of WORDS.scales) {
    const count = Math.floor(rest / scale.value);
    rest %= scale.value;
    if (count > 0) parts.push(spellSegment(count, scale));
  }
  if (rest > 0) parts.push(spellBelowMillion(rest));
  return parts.join(' ');
}

const TRIPLE_VALUES = new Map<string, number>();
const SEGMENT_VALUES = new Map<string, number>();
for (let count = 1; count < 1000; count += 1) {
  for (const place of ['alone', 'beforeThousand', 'afterThousand'] as const) {
    TRIPLE_VALUES.set(spellTriple(count, place), count);
  }
  for (const scale of WORDS.scales) {
    SEGMENT_VALUES.set(spellSegment(count, scale), count * scale.value);
  }
}

function readBelowMillion(word: string): number | null {
  const parts = word.split(WORDS.thousand.word);
  if (parts.length === 1) return TRIPLE_VALUES.get(word) ?? null;
  if (parts.length > 2) return null;
  const [high, low] = parts;
  const highValue = TRIPLE_VALUES.get(high);
  const lowValue = low === '' ? 0 : TRIPLE_VALUES.get(low);
  if (highValue === undefined || lowValue === undefined) return null;
  return highValue * WORDS.thousand.value + lowValue;
}

function readWords(line: string): number | null {
  const tokens = line.split(' ');
  let total = tokens.length % 2 === 1 ? readBelowMillion(tokens.pop() ?? '') : 0;
  for (let index = 0; index < tokens.length; index += 2) {
    const segment = SEGMENT_VALUES.get(`${tokens[index]} ${tokens[index + 1]}`);
    if (total === null || segment === undefined) return null;
    total += segment;
  }
  return total;
}

function writeDigits(value: Cardinal): string {
  return String(value).replace(/\B(?=(\d{3})+$)/g, ' ');
}

function readDigits(line: string): number | null {
  return /^\d{1,3}(?: \d{3})*$/.test(line) ? Number(line.replaceAll(' ', '')) : null;
}

function writeMixed(value: Cardinal): string | undefined {
  const scale = MIXED_SCALES.find(
    (row) => value % row.value === 0 && value / row.value >= 10 && value / row.value <= 900,
  );
  return scale && `${value / scale.value} ${scale.many}`;
}

function readMixed(line: string): number | null {
  const match = /^(\d+) (\S+)$/.exec(line);
  const scale = MIXED_SCALES.find((row) => row.many === match?.[2]);
  return match && scale ? Number(match[1]) * scale.value : null;
}

function writePower(value: Cardinal): string {
  const { mantissa, exponent } = canonical(value);
  const raised = exponent === 1 ? '' : [...String(exponent)].map((digit) => SUPERSCRIPT[Number(digit)]).join('');
  return mantissa === 1 ? `10${raised}` : `${mantissa}·10${raised}`;
}

function readPower(line: string): number | null {
  const match = POWER_LINE.exec(line);
  if (!match) return null;
  const raised = match[2];
  const exponent = raised === '' ? 1 : Number([...raised].map((char) => SUPERSCRIPT.indexOf(char)).join(''));
  return Number(match[1] ?? 1) * 10 ** exponent;
}

type Codec = {
  readonly write: (value: Cardinal) => string | undefined;
  readonly read: (line: string) => number | null;
};

const SURFACES = {
  digits: { write: writeDigits, read: readDigits },
  words: { write: writeWords, read: readWords },
  mixed: { write: writeMixed, read: readMixed },
  power: { write: writePower, read: readPower },
} satisfies Record<string, Codec>;

type Surface = keyof typeof SURFACES;

function lineFor(value: Cardinal, surface: Surface): string {
  const line = SURFACES[surface].write(value);
  if (line === undefined) throw new Error(`${value} hat keine Zeile als ${surface}`);
  return line;
}

export function readLine(line: string): Cardinal {
  const values = new Set<Cardinal>();
  for (const { read, write } of Object.values(SURFACES)) {
    const value = read(line);
    if (value !== null && isCardinal(value) && write(value) === line) values.add(value);
  }
  const [value, ...others] = values;
  if (value === undefined || others.length > 0) throw new Error(`Kann die Zeile nicht lesen: ${line}`);
  return value;
}

function range(from: number, to: number): number[] {
  return Array.from({ length: to - from + 1 }, (_, index) => from + index);
}

function powers(exponents: readonly number[]): readonly Cardinal[] {
  return exponents.map((exponent) => cardinal(10 ** exponent));
}

function products(maxValue: number, maxMantissa = 99): readonly Cardinal[] {
  const pool: Cardinal[] = [];
  for (const mantissa of range(2, maxMantissa)) {
    if (mantissa % 10 === 0) continue;
    for (let value = mantissa * 10; value <= maxValue; value *= 10) pool.push(cardinal(value));
  }
  return pool;
}

function magnitudes(minCount: number): readonly Cardinal[] {
  return [1000, 10 ** 6, 10 ** 9]
    .flatMap((scale) => range(minCount, 900).map((count) => cardinal(count * scale)))
    .filter((value) => {
      const { mantissa } = canonical(value);
      return mantissa >= 2 && mantissa <= 99;
    });
}

type Slot = { readonly surface: Surface; readonly pool: readonly Cardinal[] };

const ALL_POWERS = powers(range(0, 15));

const powerDigits: Slot = { surface: 'digits', pool: ALL_POWERS };
const powerWords: Slot = { surface: 'words', pool: powers(range(3, 11)) };
const powerMixed: Slot = { surface: 'mixed', pool: powers([4, 5, 7, 8, 10, 11]) };
const productDigits: Slot = { surface: 'digits', pool: products(900_000_000_000, 99) };
const magnitudeWords: Slot = { surface: 'words', pool: magnitudes(1) };
const magnitudeMixed: Slot = { surface: 'mixed', pool: magnitudes(10) };
const powerLine: Slot = { surface: 'power', pool: ALL_POWERS };
const productLine: Slot = { surface: 'power', pool: products(MAX_CARDINAL) };
const oneLine: Slot = { surface: 'power', pool: powers([0]) };
const topLine: Slot = { surface: 'power', pool: powers([15]) };

const BLOCK_SLOTS = [
  [powerDigits, powerDigits, powerDigits, powerDigits, powerWords, powerWords, powerMixed, powerMixed],
  [
    productDigits, productDigits, productDigits, productDigits,
    magnitudeWords, magnitudeWords, magnitudeMixed, magnitudeMixed,
  ],
  [
    powerLine, powerLine, powerLine, powerLine, powerLine, powerLine,
    productLine, productLine, productLine, productLine, productLine, productLine,
  ],
  [
    oneLine, topLine, powerLine, powerLine, powerLine, powerLine,
    productLine, productLine, productLine, productLine, productLine, productLine,
  ],
] as const;

// Narrow pools draw first, so a wide slot in the same block cannot use up every value a narrow slot could take.
const FILL_RANK: Record<Surface, number> = { mixed: 0, words: 1, digits: 2, power: 3 };

type LinesFor<Slots extends readonly Slot[]> = { readonly [Index in keyof Slots]: string };

function shuffle<T>(rng: SeededRandom, items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = rng.nextInt(0, i);
    const current = copy[i];
    copy[i] = copy[j];
    copy[j] = current;
  }
  return copy;
}

function draw(rng: SeededRandom, pool: readonly Cardinal[], used: Set<Cardinal>): Cardinal {
  const open = pool.filter((value) => !used.has(value));
  if (open.length === 0) throw new Error('Konnte keine eindeutige Zehnerpotenz erzeugen');
  const value = open[rng.nextInt(0, open.length - 1)];
  used.add(value);
  return value;
}

function fillBlock<Slots extends readonly Slot[]>(
  rng: SeededRandom,
  slots: Slots,
  order: 'display' | 'shuffled',
): LinesFor<Slots> {
  const used = new Set<Cardinal>();
  const lines: string[] = [];
  const fillOrder = slots
    .map((slot, index) => ({ slot, index }))
    .sort((a, b) => FILL_RANK[a.slot.surface] - FILL_RANK[b.slot.surface]);
  for (const { slot, index } of fillOrder) {
    lines[index] = lineFor(draw(rng, slot.pool, used), slot.surface);
  }
  return (order === 'shuffled' ? shuffle(rng, lines) : lines) as LinesFor<Slots>;
}

export function generatePotenzen2(seed: number): Potenzen2Blocks {
  const rng = new SeededRandom(seed);
  const [asPower, withPowers, withoutPower, inWords] = BLOCK_SLOTS;
  return [
    { title: 'Schreibe als Zehnerpotenz', lines: fillBlock(rng, asPower, 'display') },
    { title: 'Schreibe mithilfe von Zehnerpotenzen', lines: fillBlock(rng, withPowers, 'display') },
    { title: 'Schreibe ohne Zehnerpotenz', lines: fillBlock(rng, withoutPower, 'display') },
    { title: 'Schreibe die Zahl in Worten', lines: fillBlock(rng, inWords, 'shuffled') },
  ];
}

const EXPECTED_LINES: ReadonlyArray<readonly [number, Surface, string]> = [
  [1, 'words', 'eins'],
  [16, 'words', 'sechzehn'],
  [17, 'words', 'siebzehn'],
  [21, 'words', 'einundzwanzig'],
  [30, 'words', 'dreißig'],
  [100, 'words', 'hundert'],
  [101, 'words', 'hunderteins'],
  [1000, 'words', 'eintausend'],
  [1001, 'words', 'eintausendeins'],
  [1100, 'words', 'eintausendeinhundert'],
  [1965, 'words', 'eintausendneunhundertfünfundsechzig'],
  [10000, 'words', 'zehntausend'],
  [12000, 'words', 'zwölftausend'],
  [90000, 'words', 'neunzigtausend'],
  [101000, 'words', 'hunderteintausend'],
  [150000, 'words', 'hundertfünfzigtausend'],
  [1300000, 'words', 'eine Million dreihunderttausend'],
  [100000000, 'words', 'hundert Millionen'],
  [101000000, 'words', 'hunderteins Millionen'],
  [10 ** 11, 'words', 'hundert Milliarden'],
  [10 ** 12, 'words', 'eine Billion'],
  [10 ** 13, 'words', 'zehn Billionen'],
  [10 ** 15, 'words', 'eine Billiarde'],
  [
    10 ** 15 - 1,
    'words',
    'neunhundertneunundneunzig Billionen neunhundertneunundneunzig Milliarden neunhundertneunundneunzig Millionen neunhundertneunundneunzigtausendneunhundertneunundneunzig',
  ],
  [10000, 'mixed', '10 Tausend'],
  [90000, 'mixed', '90 Tausend'],
  [100000000, 'mixed', '100 Millionen'],
  [999, 'digits', '999'],
  [1000, 'digits', '1 000'],
  [900000000000, 'digits', '900 000 000 000'],
  [10, 'digits', '10'],
  [10, 'power', '10'],
  [1, 'power', '10⁰'],
  [100, 'power', '10²'],
  [30, 'power', '3·10'],
  [4500, 'power', '45·10²'],
  [10 ** 15, 'power', '10¹⁵'],
];

const UNREADABLE_LINES = [
  '',
  '0',
  '010',
  '1000',
  '10¹',
  '1·10⁵',
  '10¹⁶',
  'ein',
  'tausend',
  'einhundert',
  'eintausendhundert',
  'eine Millionen',
  'zwei Billiarden',
  '5 Tausend',
  '1000 Tausend',
];

type Rule = readonly [Surface, (value: Cardinal) => boolean];

function repeat(count: number, rule: Rule): Rule[] {
  return Array.from({ length: count }, () => rule);
}

function isPowerOfTen(value: Cardinal): boolean {
  return canonical(value).mantissa === 1;
}

function isProduct(maxValue: number, maxMantissa = 99): (value: Cardinal) => boolean {
  return (value) => {
    const { mantissa, exponent } = canonical(value);
    return mantissa >= 2 && mantissa <= maxMantissa && exponent >= 1 && value <= maxValue;
  };
}

function isMagnitude(minCount: number): (value: Cardinal) => boolean {
  return (value) =>
    [1000, 10 ** 6, 10 ** 9].some(
      (scale) => value % scale === 0 && value / scale >= minCount && value / scale <= 900,
    );
}

const DISPLAY_RULES: readonly (readonly Rule[])[] = [
  [
    ...repeat(4, ['digits', isPowerOfTen]),
    ...repeat(2, ['words', (value) => isPowerOfTen(value) && value >= 1000 && value <= 10 ** 11]),
    ...repeat(2, ['mixed', isPowerOfTen]),
  ],
  [
    ...repeat(4, ['digits', isProduct(900_000_000_000, 99)]),
    ...repeat(2, ['words', (value) => isMagnitude(1)(value) && isProduct(900_000_000_000, 99)(value)]),
    ...repeat(2, ['mixed', (value) => isMagnitude(10)(value) && isProduct(900_000_000_000, 99)(value)]),
  ],
  [...repeat(6, ['power', isPowerOfTen]), ...repeat(6, ['power', isProduct(MAX_CARDINAL)])],
];

function assert(ok: boolean, message: string): void {
  if (!ok) throw new Error(`checkPotenzen2: ${message}`);
}

function throws(run: () => unknown): boolean {
  try {
    run();
    return false;
  } catch {
    return true;
  }
}

function assertRoundTrip(value: Cardinal, surface: Surface): void {
  const line = lineFor(value, surface);
  assert(readLine(line) === value, `${value} as ${surface} "${line}" reads back`);
}

export function checkPotenzen2(): void {
  for (const [value, surface, line] of EXPECTED_LINES) {
    assert(lineFor(cardinal(value), surface) === line, `${value} as ${surface} is "${line}"`);
    assert(readLine(line) === value, `"${line}" reads as ${value}`);
  }

  for (const line of UNREADABLE_LINES) {
    assert(throws(() => readLine(line)), `"${line}" is not a line`);
  }

  for (let value = 1; value <= 10000; value += 1) assertRoundTrip(cardinal(value), 'words');
  for (const value of ALL_POWERS) {
    for (const surface of ['digits', 'words', 'power'] as const) assertRoundTrip(value, surface);
  }
  for (const slot of new Set(BLOCK_SLOTS.flat())) {
    for (const value of slot.pool) assertRoundTrip(value, slot.surface);
  }

  for (const seed of [0, 1, 42, 12345, 999999]) {
    const blocks = generatePotenzen2(seed);
    assert(JSON.stringify(blocks) === JSON.stringify(generatePotenzen2(seed)), `seed ${seed} repeats its sheet`);
    assert(
      blocks.map((block) => `${block.title}:${block.lines.length}`).join('|') ===
        'Schreibe als Zehnerpotenz:8|Schreibe mithilfe von Zehnerpotenzen:8|Schreibe ohne Zehnerpotenz:12|Schreibe die Zahl in Worten:12',
      `seed ${seed} has four blocks with 8, 8, 12, and 12 lines`,
    );

    for (const block of blocks) {
      const values = block.lines.map(readLine);
      assert(new Set(values).size === values.length, `seed ${seed} "${block.title}" has unique numbers`);
    }

    DISPLAY_RULES.forEach((rules, blockIndex) => {
      blocks[blockIndex].lines.forEach((line, index) => {
        const [surface, holds] = rules[index];
        const value = readLine(line);
        assert(lineFor(value, surface) === line && holds(value), `seed ${seed} block ${blockIndex + 1} line "${line}"`);
      });
    });

    const inWords = blocks[3].lines.map(readLine);
    assert(
      blocks[3].lines.every((line, index) => lineFor(inWords[index], 'power') === line),
      `seed ${seed} block 4 shows power lines`,
    );
    assert(inWords.includes(cardinal(1)) && inWords.includes(cardinal(MAX_CARDINAL)), `seed ${seed} block 4 has 1 and 10^15`);
    assert(inWords.filter(isPowerOfTen).length === 6, `seed ${seed} block 4 has six powers of ten`);
    assert(inWords.filter(isProduct(MAX_CARDINAL)).length === 6, `seed ${seed} block 4 has six products`);
  }
}
