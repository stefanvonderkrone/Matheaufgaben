import type { ReactNode } from 'react';
import { defaultConfig, divisionWithRemainderConfig, multiplicationConfig } from './config/math_config';
import { AdditionSubtractionWorksheet } from './components/addition_subtraction_worksheet';
import { CalculationRulesWorksheet } from './components/calculation_rules_worksheet';
import { DivisionMitRestWorksheet } from './components/division_mit_rest_worksheet';
import { DivisionWorksheet } from './components/division_worksheet';
import { EstimateWorksheet } from './components/estimate_worksheet';
import { Klassenarbeit1Worksheet } from './components/klassenarbeit1_worksheet';
import { MixedWorksheet } from './components/mixed_worksheet';
import { MultiplicationWorksheet } from './components/multiplication_worksheet';
import { NumberLineWorksheet } from './components/number_line_worksheet';
import { Potenzen2Worksheet } from './components/potenzen2_worksheet';
import { PowersWorksheet } from './components/powers_worksheet';
import { RoundingWorksheet } from './components/rounding_worksheet';
import { StoryProblemsWorksheet } from './components/story_problems_worksheet';
import { generateKlassenarbeit1 } from './klassenarbeit1';
import { generatePotenzen2 } from './potenzen2';
import { generateAdditionSubtractionProblems } from './utils/addition_subtraction_generator';
import { generateCalculationRulesProblems } from './utils/calculation_rules_generator';
import { generateDivisionProblems } from './utils/division_generator';
import { generateDivisionWithRemainderProblems } from './utils/division_mit_rest_generator';
import { generateEstimateProblems } from './utils/estimate_generator';
import { generateMixedProblems } from './utils/mixed_problems_generator';
import { generateMultiplicationProblems } from './utils/multiplication_generator';
import { generateNumberLineProblems } from './utils/number_line_generator';
import { generatePowersProblems } from './utils/powers_generator';
import { generateRoundingProblems } from './utils/rounding_generator';
import { generateStoryProblems } from './utils/story_problems_generator';

const GRADES = [
  { id: 'klasse-4', title: 'Klasse 4' },
  { id: 'klasse-5', title: 'Klasse 5' },
] as const;

export type Sheet = {
  readonly path: `/${string}`;
  readonly gradeId: (typeof GRADES)[number]['id'];
  readonly title: string;
  readonly heading: string;
  readonly description: string;
  readonly colorClass: string;
  readonly language: 'de' | 'en';
  readonly render: (seed: number) => ReactNode;
};

export const sheets = [
  {
    path: '/division',
    gradeId: 'klasse-4',
    title: 'Schriftliche Division',
    heading: 'Schriftliche Division',
    description: 'Long Division Practice',
    colorClass: 'bg-blue-100 hover:bg-blue-200',
    language: 'en',
    render: (seed) => (
      <DivisionWorksheet problems={generateDivisionProblems(defaultConfig.problemsPerPage, seed)} />
    ),
  },
  {
    path: '/schriftliche-division-mit-rest',
    gradeId: 'klasse-4',
    title: 'Schriftliche Division mit Rest',
    heading: 'Schriftliche Division mit Rest',
    description: 'Long Division with Remainder',
    colorClass: 'bg-green-100 hover:bg-green-200',
    language: 'en',
    render: (seed) => (
      <DivisionMitRestWorksheet
        problems={generateDivisionWithRemainderProblems(divisionWithRemainderConfig.problemsPerPage, seed)}
      />
    ),
  },
  {
    path: '/multiplication',
    gradeId: 'klasse-4',
    title: 'Schriftliche Multiplikation',
    heading: 'Schriftliche Multiplikation',
    description: 'Multiplikation (3-4 stellig × 1 stellig)',
    colorClass: 'bg-purple-100 hover:bg-purple-200',
    language: 'en',
    render: (seed) => (
      <MultiplicationWorksheet
        problems={generateMultiplicationProblems(multiplicationConfig.problemsPerPage, seed)}
      />
    ),
  },
  {
    path: '/sammelaufgaben',
    gradeId: 'klasse-4',
    title: 'Sammelaufgaben',
    heading: 'Sammelaufgaben (Division, Division mit Rest, Multiplikation)',
    description: 'Division, Division mit Rest, Multiplikation (je 4 Aufgaben)',
    colorClass: 'bg-orange-100 hover:bg-orange-200',
    language: 'de',
    render: (seed) => <MixedWorksheet problems={generateMixedProblems(seed).problems} />,
  },
  {
    path: '/ueberschlag',
    gradeId: 'klasse-4',
    title: 'Überschlagsaufgaben',
    heading: 'Überschlagsaufgaben',
    description: 'Addition, Subtraktion, Multiplikation mit Überschlag (je 4 Aufgaben)',
    colorClass: 'bg-teal-100 hover:bg-teal-200',
    language: 'de',
    render: (seed) => (
      <>
        <p className="text-center text-gray-600 mb-6 no-print max-w-2xl mx-auto">
          Runde zuerst auf volle Hunderter und berechne den Überschlag. Schreibe dann das genaue Ergebnis.
        </p>
        <EstimateWorksheet problems={generateEstimateProblems(seed)} />
      </>
    ),
  },
  {
    path: '/addition-subtraktion-1',
    gradeId: 'klasse-5',
    title: 'Addition/Subtraktion 1',
    heading: 'Addition/Subtraktion 1',
    description: '10 Aufgaben: 2- und 3-stellige Zahlen addieren und subtrahieren',
    colorClass: 'bg-sky-100 hover:bg-sky-200',
    language: 'de',
    render: (seed) => <AdditionSubtractionWorksheet problems={generateAdditionSubtractionProblems(seed)} />,
  },
  {
    path: '/zahlenstrahl-1',
    gradeId: 'klasse-5',
    title: 'Zahlenstrahl 1',
    heading: 'Zahlenstrahl 1',
    description: '10 Aufgaben: zwei positive natürliche Zahlen auf dem Zahlenstrahl eintragen',
    colorClass: 'bg-lime-100 hover:bg-lime-200',
    language: 'de',
    render: (seed) => <NumberLineWorksheet problems={generateNumberLineProblems(seed)} />,
  },
  {
    path: '/rechenregeln-1',
    gradeId: 'klasse-5',
    title: 'Rechenregeln 1',
    heading: 'Rechenregeln 1',
    description: '10 Aufgaben: Klammern und Reihenfolge der Rechenoperationen',
    colorClass: 'bg-amber-100 hover:bg-amber-200',
    language: 'de',
    render: (seed) => <CalculationRulesWorksheet problems={generateCalculationRulesProblems(seed)} />,
  },
  {
    path: '/sachaufgaben-1',
    gradeId: 'klasse-5',
    title: 'Sachaufgaben 1',
    heading: 'Sachaufgaben 1',
    description: '5 Sachaufgaben: Strecken, Runden und Nährwerte',
    colorClass: 'bg-rose-100 hover:bg-rose-200',
    language: 'de',
    render: (seed) => <StoryProblemsWorksheet problems={generateStoryProblems(seed)} />,
  },
  {
    path: '/runden-1',
    gradeId: 'klasse-5',
    title: 'Runden 1',
    heading: 'Runden 1',
    description: 'Runden auf 10er, 100er und 1000er sowie kleinste und größte Ausgangszahl',
    colorClass: 'bg-indigo-100 hover:bg-indigo-200',
    language: 'de',
    render: (seed) => {
      const problems = generateRoundingProblems(seed);
      return <RoundingWorksheet roundProblems={problems.roundProblems} rangeProblems={problems.rangeProblems} />;
    },
  },
  {
    path: '/potenzen-1',
    gradeId: 'klasse-5',
    title: 'Potenzen 1',
    heading: 'Potenzen 1',
    description: 'Produkte als Potenz, Potenzen berechnen, Zehnerpotenzen',
    colorClass: 'bg-cyan-100 hover:bg-cyan-200',
    language: 'de',
    render: (seed) => {
      const problems = generatePowersProblems(seed);
      return (
        <PowersWorksheet
          productProblems={problems.productProblems}
          evaluateProblems={problems.evaluateProblems}
          tenProblems={problems.tenProblems}
        />
      );
    },
  },
  {
    path: '/potenzen-2',
    gradeId: 'klasse-5',
    title: 'Potenzen 2',
    heading: 'Potenzen 2',
    description: 'Zehnerpotenzen schreiben, lesen und in Worten angeben',
    colorClass: 'bg-fuchsia-100 hover:bg-fuchsia-200',
    language: 'de',
    render: (seed) => <Potenzen2Worksheet blocks={generatePotenzen2(seed)} />,
  },
  {
    path: '/klassenarbeit-1',
    gradeId: 'klasse-5',
    title: 'Übung Klassenarbeit 1',
    heading: 'Übung 1. KA: Natürliche Zahlen & Brüche',
    description: '3 Stationen: Rechnen, Sachaufgaben, Brüche. Mit Lösung.',
    colorClass: 'bg-emerald-100 hover:bg-emerald-200',
    language: 'de',
    render: (seed) => <Klassenarbeit1Worksheet sheet={generateKlassenarbeit1(seed)} />,
  },
] as const satisfies readonly Sheet[];

// A widened array or a widened path would let a duplicate pass, so both count as not unique.
type PathsAreUnique<Rest extends readonly { readonly path: string }[]> = Rest extends readonly []
  ? true
  : Rest extends readonly [
        infer First extends { readonly path: string },
        ...infer Others extends readonly { readonly path: string }[],
      ]
    ? `/${string}` extends First['path']
      ? false
      : First['path'] extends Others[number]['path']
        ? false
        : PathsAreUnique<Others>
    : false;

export const pathsAreUnique: PathsAreUnique<typeof sheets> = true;

export const gradeCategories = GRADES.map((grade) => ({
  ...grade,
  worksheets: sheets.filter((sheet) => sheet.gradeId === grade.id),
}));
