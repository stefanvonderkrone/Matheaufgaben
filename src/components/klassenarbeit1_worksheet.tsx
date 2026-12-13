import type { ReactNode } from 'react';
import type { Frac, Klassenarbeit1, PaperStory, RuleTask, SeedStory } from '../klassenarbeit1';

const NUMBER_WORDS = ['null', 'eine', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun'];
const SUPERSCRIPT = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const TEXT = 'text-lg sm:text-xl print:text-[12pt] leading-relaxed';

function word(value: number): string {
  return NUMBER_WORDS[value] ?? String(value);
}

function power(base: number, exp: number): string {
  return `${base}${SUPERSCRIPT[exp]}`;
}

function F({ n, d }: { n: ReactNode; d: ReactNode }) {
  return (
    <span className="inline-flex flex-col items-center align-middle mx-1 leading-none text-[0.9em]">
      <span className="px-0.5">{n}</span>
      <span className="self-stretch border-t border-current" />
      <span className="px-0.5">{d}</span>
    </span>
  );
}

function Fr({ f }: { f: Frac }) {
  return <F n={f.n} d={f.d} />;
}

function Station({ title, tasks, children }: { title: string; tasks: number; children: ReactNode }) {
  return (
    <section className="space-y-6 print:space-y-5">
      <div className="bg-gray-100 px-3 py-2 print:bg-gray-100">
        <h2 className="text-xl sm:text-2xl print:text-[14pt] font-bold">{title}</h2>
        <p className="text-gray-700 print:text-[11pt]">Bearbeite mindestens 2 von {tasks} Aufgaben. Kontrolliere deine Lösung eigenständig.</p>
      </div>
      {children}
    </section>
  );
}

function Task({
  number,
  level,
  children,
}: {
  number: number;
  level: 1 | 2 | 3;
  children: ReactNode;
}) {
  return (
    <div className="print-break-inside-avoid">
      <div className={`flex gap-2 ${TEXT}`}>
        <span className="font-semibold w-6 shrink-0">{number}.</span>
        <span className="w-7 shrink-0 text-gray-600">{'°'.repeat(level)}</span>
        <div className="space-y-2 min-w-0">
          {children}
        </div>
      </div>
    </div>
  );
}

function Parts({ items }: { items: readonly ReactNode[] }) {
  return (
    <div className="flex flex-wrap gap-x-10 gap-y-2">
      {items.map((item, index) => (
        <span key={index} className="whitespace-nowrap">
          {String.fromCharCode(97 + index)}) {item}
        </span>
      ))}
    </div>
  );
}

function SubParts({ items }: { items: readonly ReactNode[] }) {
  return (
    <div className="space-y-1">
      {items.map((item, index) => (
        <div key={index} className="flex gap-2">
          <span>{String.fromCharCode(97 + index)})</span>
          <div>{item}</div>
        </div>
      ))}
    </div>
  );
}

function ruleExpression(task: RuleTask): string {
  const { a, b, c, d } = task;
  switch (task.kind) {
    case 'a+b·(c+d)':
      return `${a} + ${b} · (${c} + ${d})`;
    case '(a−b)·(c+d)':
      return `(${a} – ${b}) · (${c} + ${d})`;
    case 'a+b:c·d':
      return `${a} + ${b} : ${c} · ${d}`;
    case '(a+b):c+d':
      return `(${a} + ${b}) : ${c} + ${d}`;
  }
}

function ruleSteps(task: RuleTask): string {
  const { a, b, c, d } = task;
  switch (task.kind) {
    case 'a+b·(c+d)':
      return `${ruleExpression(task)} = ${a} + ${b} · ${c + d} = ${a} + ${b * (c + d)} = ${task.result}`;
    case '(a−b)·(c+d)':
      return `${ruleExpression(task)} = ${a - b} · ${c + d} = ${task.result}`;
    case 'a+b:c·d':
      return `${ruleExpression(task)} = ${a} + ${b / c} · ${d} = ${a} + ${(b / c) * d} = ${task.result}`;
    case '(a+b):c+d':
      return `${ruleExpression(task)} = ${a + b} : ${c} + ${d} = ${(a + b) / c} + ${d} = ${task.result}`;
  }
}

function divide(a: number, b: number): string {
  const rest = a % b;
  return rest === 0 ? `${a} : ${b} = ${a / b}` : `${a} : ${b} = ${Math.floor(a / b)} R ${rest}`;
}

function seatsText(seats: Klassenarbeit1['sach']['seats']): string {
  return seats.place === 'bus'
    ? `Ein Bus hat ${seats.total} Plätze. ${seats.taken} Plätze davon sind bereits besetzt. Bestimme die Anzahl der freien Plätze.`
    : `Ein Kinosaal hat ${seats.total} Plätze. Für eine Vorstellung sind ${seats.taken} Karten verkauft. Jede Karte gilt für einen Platz. Bestimme die Anzahl der freien Plätze.`;
}

function seedIntro(story: SeedStory): string {
  const { person, tomato, potato, flower } = story;
  return `${person.name} bestellt Saatgut für den Garten. ${person.pronoun === 'er' ? 'Er' : 'Sie'} bestellt ${word(tomato.bags)} Tüten Tomaten mit jeweils ${tomato.seeds} Samen, ${word(potato.bags)} Tüten Kartoffeln mit jeweils ${potato.seeds} Samen und ${word(flower.bags)} Tüten Blumen mit jeweils ${flower.seeds} Samen. Durch eine Windböe gehen leider ${story.lost} Samen verloren. ${person.name} möchte wissen, wie viele Samen ${person.pronoun} noch insgesamt hat.`;
}

function paperIntro(story: PaperStory): string {
  const { person } = story;
  return `Für einen Bastelnachmittag bestellt ${person.name} ${word(story.packs)} Packungen Bastelpapier. Jede Packung soll ${story.sheetsPerPack} Blatt Papier enthalten. Zur Vorbereitung verbraucht ${person.name} bereits ${story.preparation} Blatt. Am Nachmittag selbst braucht ${person.pronoun} ${story.afternoon} Blatt. ${person.name} möchte wissen, wie viele Blätter übrig bleiben.`;
}

type LineMark = { readonly tick: number; readonly label: Frac; readonly below?: boolean };
type LineSpan = { readonly from: number; readonly to: number; readonly label: Frac };

function NumberLine({
  unit,
  wholes,
  marks,
  spans = [],
}: {
  unit: number;
  wholes: number;
  marks: readonly LineMark[];
  spans?: readonly LineSpan[];
}) {
  const ticks = unit * wholes;
  const step = Math.min(40, 560 / ticks);
  const x0 = 20;
  const axisY = 60;
  const width = x0 + ticks * step + 40;
  const height = spans.length > 0 ? 150 : 120;
  const x = (tick: number) => x0 + tick * step;

  const label = (cx: number, top: number, f: Frac, key: string) => (
    <g key={key} className="fill-green-800">
      <text x={cx} y={top} textAnchor="middle" fontSize="14">{f.n}</text>
      <line x1={cx - 8} x2={cx + 8} y1={top + 4} y2={top + 4} stroke="currentColor" className="text-green-800" />
      <text x={cx} y={top + 18} textAnchor="middle" fontSize="14">{f.d}</text>
    </g>
  );

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full max-w-2xl my-2" role="img">
      <line x1={x0} x2={x(ticks) + 25} y1={axisY} y2={axisY} stroke="black" strokeWidth="1.5" />
      <path d={`M ${x(ticks) + 25} ${axisY} l -8 -5 v 10 z`} fill="black" />
      {Array.from({ length: ticks + 1 }, (_, i) => {
        const whole = i % unit === 0;
        return (
          <g key={i}>
            <line x1={x(i)} x2={x(i)} y1={axisY - (whole ? 9 : 5)} y2={axisY + (whole ? 9 : 5)} stroke="black" />
            {whole && (
              <text x={x(i)} y={axisY + 26} textAnchor="middle" fontSize="14">{i / unit}</text>
            )}
          </g>
        );
      })}
      {marks.map((mark, index) => (
        <g key={index}>
          <circle cx={x(mark.tick)} cy={axisY} r="4" className="fill-green-700" />
          {mark.below
            ? label(x(mark.tick), axisY + 26, mark.label, `l${index}`)
            : label(x(mark.tick), axisY - 34, mark.label, `l${index}`)}
        </g>
      ))}
      {spans.map((span, index) => (
        <g key={`s${index}`} className="text-green-800">
          <path
            d={`M ${x(span.from)} ${axisY + 14} v 6 H ${x(span.to)} v -6`}
            fill="none"
            stroke="currentColor"
          />
          {label((x(span.from) + x(span.to)) / 2, axisY + 40, span.label, `sl${index}`)}
        </g>
      ))}
    </svg>
  );
}

function at(f: Frac, unit: number): number {
  return (f.n * unit) / f.d;
}

function Solution({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-4">
      <h3 className="text-lg sm:text-xl print:text-[13pt] font-bold bg-gray-100 px-3 py-1">{title}</h3>
      <div className={`space-y-4 ${TEXT}`}>{children}</div>
    </section>
  );
}

function Item({ number, children }: { number: number; children: ReactNode }) {
  return (
    <div className="flex gap-2 print-break-inside-avoid">
      <span className="font-semibold w-6 shrink-0">{number}.</span>
      <div className="space-y-1 min-w-0 flex-1">{children}</div>
    </div>
  );
}

export function Klassenarbeit1Worksheet({ sheet }: { sheet: Klassenarbeit1 }) {
  const { rechnen: r, sach: s, brueche: b } = sheet;
  const story = s.story;
  const m = b.middle;
  const tomatoSeeds = story.kind === 'saatgut' ? story.tomato.bags * story.tomato.seeds : 0;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-8 space-y-10 print:space-y-8">
      <Station title="Station KA-1: Rechnen" tasks={3}>
        <Task number={1} level={1}>
          <p>Berechne das Ergebnis.</p>
          <Parts
            items={[
              `${r.add.a} + ${r.add.b}`,
              `${r.sub.a} – ${r.sub.b}`,
              `${r.mul.a} · ${r.mul.b}`,
              `${r.div.a} : ${r.div.b}`,
            ]}
          />
        </Task>
        <Task number={2} level={1}>
          <p>Berechne das Ergebnis.</p>
          <p className="italic">Zur Erinnerung: 2³ = 2 · 2 · 2</p>
          <Parts items={r.powers.map((p) => power(p.base, p.exp))} />
        </Task>
        <Task number={3} level={2}>
          <p>Berechne das Ergebnis. Beachte die Vorrangregeln.</p>
          <Parts items={r.rules.map(ruleExpression)} />
          <p className="text-base print:text-[10pt] text-gray-700">
            Hinweis: Beachte zuerst Klammer vor Punkt vor Strich. Rechne danach von links nach rechts.
          </p>
        </Task>
      </Station>

      <Station title="Station KA-2: Sachaufgaben" tasks={3}>
        <Task number={1} level={1}>
          <p>{seatsText(s.seats)}</p>
        </Task>
        <Task number={2} level={2}>
          <p>{story.kind === 'saatgut' ? seedIntro(story) : paperIntro(story)}</p>
          <SubParts
            items={[
              'Gib die gegebenen und gesuchten Werte an.',
              story.kind === 'saatgut'
                ? `Bestimme die Anzahl der Samen, die ${story.person.name} noch übrig hat.`
                : 'Berechne, wie viele Blätter nach dem Bastelnachmittag übrig bleiben.',
              'Formuliere einen Antwortsatz.',
            ]}
          />
        </Task>
        <Task number={3} level={3}>
          <p>Lies vorher die Einleitung zu Aufgabe 2.</p>
          {story.kind === 'saatgut' ? (
            <p>
              {story.person.name} möchte doppelt so viele Kartoffelsamen wie Tomatensamen aussäen. Von den Blumen möchte{' '}
              {story.person.pronoun} doppelt so viele Samen aussäen wie von den Kartoffeln. Rechne mit allen Tomatensamen
              aus den bestellten Tüten. Bestimme, wie viele Tüten Kartoffeln und wie viele Tüten Blumen{' '}
              {story.person.pronoun} mindestens bestellen muss.
            </p>
          ) : (
            <p>
              {story.person.name} stellt fest, dass {word(story.halfPacks)} der {word(story.packs)}{' '}
              Packungen nur halb so viele Blätter wie erwartet enthielten. Ermittle die Anzahl der Blätter, die nun nach
              dem Bastelnachmittag noch übrig sind.
            </p>
          )}
        </Task>
      </Station>

      <Station title="Station KA-3: Brüche" tasks={5}>
        <Task number={1} level={1}>
          <p>Zeichne einen Zahlenstrahl. Trage dort folgende Brüche ein.</p>
          <p className="text-2xl print:text-[16pt]">
            {b.numberLine.fracs.map((f, i) => (
              <span key={i} className="mr-6"><Fr f={f} /></span>
            ))}
          </p>
        </Task>
        <Task number={2} level={2}>
          <p>Kürze die Brüche so weit wie möglich.</p>
          <Parts items={b.reduce.map((t, i) => <Fr key={i} f={t.frac} />)} />
        </Task>
        <Task number={3} level={2}>
          <p>
            Erkläre mithilfe eines Zahlenstrahls, dass die Zahlen <Fr f={b.equal.first} /> und{' '}
            <Fr f={b.equal.second} /> gleich sind.
          </p>
        </Task>
        <Task number={4} level={3}>
          <p>
            Du kannst zwei Brüche addieren, wenn sie den gleichen Nenner haben. Du musst dann die beiden Zähler addieren
            und den Nenner beibehalten, zum Beispiel:{' '}
            <span className="whitespace-nowrap">
              <F n={1} d={5} /> + <F n={2} d={5} /> = <F n="1 + 2" d={5} /> = <F n={3} d={5} />
            </span>
          </p>
          <p>Gib das Ergebnis der Aufgaben an. Kürze, wenn möglich.</p>
          <Parts
            items={b.add.map((t, i) => (
              <span key={i}>
                <F n={t.a} d={t.d} /> + <F n={t.b} d={t.d} />
              </span>
            ))}
          />
        </Task>
        <Task number={5} level={3}>
          <p>
            Alina behauptet, dass zwischen <Fr f={m.left} /> und <Fr f={m.right} /> der Bruch <Fr f={m.claim} /> genau in
            der Mitte liegt.
          </p>
          <SubParts
            items={[
              'Zeige mithilfe eines Zahlenstrahls, dass diese Aussage falsch ist.',
              <>
                Bestimme den Bruch, der genau in der Mitte zwischen <Fr f={m.left} /> und <Fr f={m.right} /> liegt.
              </>,
            ]}
          />
        </Task>
      </Station>

      <div className="space-y-8 print:break-before-page">
        <h2 className="text-2xl print:text-[16pt] font-bold">Lösung</h2>

        <Solution title="Lösung – Station KA-1">
          <Item number={1}>
            <Parts items={[r.add.result, r.sub.result, r.mul.result, r.div.result]} />
          </Item>
          <Item number={2}>
            <Parts
              items={r.powers.map(
                (p) => `${power(p.base, p.exp)} = ${Array.from({ length: p.exp }, () => p.base).join(' · ')} = ${p.result}`,
              )}
            />
          </Item>
          <Item number={3}>
            <SubParts items={r.rules.map(ruleSteps)} />
          </Item>
        </Solution>

        <Solution title="Lösung – Station KA-2">
          <Item number={1}>
            <p>geg.: {s.seats.total} Plätze, {s.seats.taken} besetzt</p>
            <p>ges.: Anzahl der freien Plätze</p>
            <p>Lös.: {s.seats.total} – {s.seats.taken} = {s.seats.free}</p>
            <p>Antw.: Es gibt {s.seats.free} freie Plätze.</p>
          </Item>
          {story.kind === 'saatgut' ? (
            <>
              <Item number={2}>
                <SubParts
                  items={[
                    <>
                      <p>
                        geg.: {story.tomato.bags} Tüten mit {story.tomato.seeds} Samen, {story.potato.bags} Tüten mit{' '}
                        {story.potato.seeds} Samen, {story.flower.bags} Tüten mit {story.flower.seeds} Samen,{' '}
                        {story.lost} Samen gehen verloren
                      </p>
                      <p>ges.: Anzahl der übrigen Samen</p>
                    </>,
                    <>
                      <p>
                        {story.tomato.bags} · {story.tomato.seeds} = {tomatoSeeds}, {story.potato.bags} · {story.potato.seeds} ={' '}
                        {story.potato.bags * story.potato.seeds}, {story.flower.bags} · {story.flower.seeds} ={' '}
                        {story.flower.bags * story.flower.seeds}
                      </p>
                      <p>
                        {tomatoSeeds} + {story.potato.bags * story.potato.seeds} + {story.flower.bags * story.flower.seeds} ={' '}
                        {story.left + story.lost}
                      </p>
                      <p>
                        {story.left + story.lost} – {story.lost} = {story.left}
                      </p>
                    </>,
                    `${story.person.name} hat noch ${story.left} Samen übrig.`,
                  ]}
                />
              </Item>
              <Item number={3}>
                <p>
                  Kartoffelsamen: mindestens {tomatoSeeds} · 2 = {2 * tomatoSeeds}
                </p>
                <p>
                  {divide(2 * tomatoSeeds, story.potato.seeds)}, also {story.potatoBags} Tüten
                </p>
                <p>
                  Blumensamen: mindestens {2 * tomatoSeeds} · 2 = {4 * tomatoSeeds}
                </p>
                <p>
                  {divide(4 * tomatoSeeds, story.flower.seeds)}, also {story.flowerBags} Tüten
                </p>
                <p>
                  Antw.: {story.person.pronoun === 'er' ? 'Er' : 'Sie'} muss {story.potatoBags} Tüten Kartoffeln und{' '}
                  {story.flowerBags} Tüten Blumen bestellen.
                </p>
              </Item>
            </>
          ) : (
            <>
              <Item number={2}>
                <SubParts
                  items={[
                    <>
                      <p>
                        geg.: {story.packs} Packungen, {story.sheetsPerPack} Blatt je Packung, {story.preparation} Blatt
                        Vorbereitung, {story.afternoon} Blatt am Nachmittag
                      </p>
                      <p>ges.: Anzahl der übrigen Blätter</p>
                    </>,
                    <>
                      <p>
                        Blätter insgesamt: {story.packs} · {story.sheetsPerPack} = {story.packs * story.sheetsPerPack}
                      </p>
                      <p>
                        benötigte Blätter: {story.preparation} + {story.afternoon} = {story.preparation + story.afternoon}
                      </p>
                      <p>
                        übrige Blätter: {story.packs * story.sheetsPerPack} – {story.preparation + story.afternoon} ={' '}
                        {story.left}
                      </p>
                    </>,
                    `Es bleiben ${story.left} Blätter übrig.`,
                  ]}
                />
              </Item>
              <Item number={3}>
                <p>
                  Eine halbe Packung enthält nur {story.sheetsPerPack} : 2 = {story.sheetsPerPack / 2} Blatt.
                </p>
                <p>
                  Insgesamt fehlen {story.halfPacks} · {story.sheetsPerPack / 2} ={' '}
                  {(story.halfPacks * story.sheetsPerPack) / 2} Blatt.
                </p>
                <p>
                  Übrig bleiben nur noch {story.left} – {(story.halfPacks * story.sheetsPerPack) / 2} ={' '}
                  {story.leftAfterHalfPacks} Blätter.
                </p>
              </Item>
            </>
          )}
        </Solution>

        <Solution title="Lösung – Station KA-3">
          <Item number={1}>
            <NumberLine
              unit={b.numberLine.unit}
              wholes={2}
              marks={b.numberLine.fracs.map((f) => ({ tick: at(f, b.numberLine.unit), label: f }))}
            />
            <p>
              Ein Teilstrich ist <F n={1} d={b.numberLine.unit} />.
            </p>
            <p>
              {b.numberLine.fracs
                .filter((f) => f.d !== b.numberLine.unit)
                .map((f, i) => (
                  <span key={i} className="mr-4">
                    <Fr f={f} /> = <F n={at(f, b.numberLine.unit)} d={b.numberLine.unit} />
                  </span>
                ))}
            </p>
          </Item>
          <Item number={2}>
            <Parts
              items={b.reduce.map((t, i) => (
                <span key={i}>
                  <Fr f={t.frac} /> = <Fr f={t.result} /> (gekürzt mit {t.by})
                </span>
              ))}
            />
          </Item>
          <Item number={3}>
            <p>Beide Brüche liegen auf dem Zahlenstrahl an der gleichen Stelle. Also sind sie gleich.</p>
            {(() => {
              const unit = Math.max(b.equal.first.d, b.equal.second.d);
              return (
                <NumberLine
                  unit={unit}
                  wholes={1}
                  marks={[
                    { tick: at(b.equal.first, unit), label: b.equal.first },
                    { tick: at(b.equal.second, unit), label: b.equal.second, below: true },
                  ]}
                />
              );
            })()}
          </Item>
          <Item number={4}>
            <Parts
              items={b.add.map((t, i) => (
                <span key={i}>
                  <F n={t.a} d={t.d} /> + <F n={t.b} d={t.d} /> = <F n={`${t.a} + ${t.b}`} d={t.d} /> ={' '}
                  <F n={t.a + t.b} d={t.d} />
                  {t.result.d !== t.d && (
                    <>
                      {' '}
                      = <Fr f={t.result} />
                    </>
                  )}
                </span>
              ))}
            />
          </Item>
          <Item number={5}>
            <SubParts
              items={[
                <>
                  <NumberLine
                    unit={m.unit}
                    wholes={1}
                    marks={[m.left, m.claim, m.right].map((f) => ({ tick: at(f, m.unit), label: f }))}
                    spans={[
                      { from: at(m.left, m.unit), to: at(m.claim, m.unit), label: { n: at(m.claim, m.unit) - at(m.left, m.unit), d: m.unit } },
                      { from: at(m.claim, m.unit), to: at(m.right, m.unit), label: { n: at(m.right, m.unit) - at(m.claim, m.unit), d: m.unit } },
                    ]}
                  />
                  <p>
                    Die Abstände von <Fr f={m.claim} /> zu den beiden Brüchen sind unterschiedlich groß. Also liegt{' '}
                    <Fr f={m.claim} /> nicht genau in der Mitte.
                  </p>
                </>,
                <>
                  <p>
                    Beide Brüche auf einen gemeinsamen Nenner erweitern:{' '}
                    <span className="whitespace-nowrap">
                      <Fr f={m.left} /> = <F n={at(m.left, m.denominator)} d={m.denominator} />
                    </span>{' '}
                    und{' '}
                    <span className="whitespace-nowrap">
                      <Fr f={m.right} /> = <F n={at(m.right, m.denominator)} d={m.denominator} />
                    </span>
                  </p>
                  <p>
                    Genau in der Mitte: <F n={at(m.result, m.denominator)} d={m.denominator} />
                    {m.result.d !== m.denominator && (
                      <>
                        {' '}
                        = <Fr f={m.result} />
                      </>
                    )}
                  </p>
                </>,
              ]}
            />
          </Item>
        </Solution>
      </div>
    </div>
  );
}
