# Agent rules

| Rule | What enforces it |
| --- | --- |
| A worksheet path lives in `src/sheets.tsx`. Two rows cannot share a path. A widened path is not unique. | `pathsAreUnique` in `src/sheets.tsx`. `tsc` fails when that value is not `true`. |
| Potenzen 2 builds each visible line from one whole number. `readLine` returns that number. | `node --experimental-strip-types scripts/check-potenzen2.mjs` during `npm run build`. |
| Übung Klassenarbeit 1 uses only natural numbers and fractions. Every result is a natural number or a fully reduced fraction. No result is negative or a decimal number. | `node --experimental-strip-types scripts/check-klassenarbeit1.mjs` during `npm run build`. The check computes each solution again from the task numbers. |
| `DivisionMitRestGrid` is the only drawing of the P: cell. | `node scripts/check-grid-doc.mjs` during `npm run build`. The check fails when `docs/schriftliche-division-mit-rest.md` contains `[P:]`. |
