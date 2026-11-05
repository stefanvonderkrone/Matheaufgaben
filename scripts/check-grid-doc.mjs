import { readFileSync } from 'node:fs';

const file = 'docs/schriftliche-division-mit-rest.md';
const text = readFileSync(file, 'utf8');

if (text.includes('[P:]')) {
  console.error(`${file} draws a P: cell. DivisionMitRestGrid in src/components/division_mit_rest_grid.tsx owns that cell.`);
  process.exit(1);
}
