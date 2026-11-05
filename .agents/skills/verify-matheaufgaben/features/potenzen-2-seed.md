# Potenzen 2 seed

Potenzen 2 seed opens the Klasse 5 worksheet for a seed in the URL. The same seed shows the same lines on a second load. A different seed shows different lines.

## Sub-features

- `potenzen-2-open` shows seed `12345`, the heading `Potenzen 2`, and the four block headings.
- `potenzen-2-lines` shows the digit line `100 000 000`, the word `zehn Millionen`, the block 2 line `880 000`, and the power lines `10⁰` and `10¹⁵`.
- `potenzen-2-reload` shows the same page text after a second load.
- `potenzen-2-other-seed` shows different lines for seed `42`.
- `potenzen-2-overview` opens the worksheet from the Klasse 5 link. That link uses a random seed.

## How to get to it (user POV)

- Open `/potenzen-2?seed=12345`.
- Open `/potenzen-2?seed=42` for the comparison load.
- Open `/` and choose the link whose visible title is `Potenzen 2`.
- A bare `/potenzen-2` also uses seed `12345`. Use the explicit query for the seed proof.

## Driving it with drive.mjs

Preconditions:

- Doctor prints `ok` for `http://127.0.0.1:5199`.
- The evidence directory is `artifacts/verify-matheaufgaben/evidence/potenzen-2-seed`.

- **Create the evidence directory.** Run `mkdir -p artifacts/verify-matheaufgaben/evidence/potenzen-2-seed`.
- **Record doctor.** Save the doctor result. Run `node .agents/skills/verify-matheaufgaben/scripts/drive.mjs doctor > artifacts/verify-matheaufgaben/evidence/potenzen-2-seed/doctor.txt`. The file starts with `ok`.
- **Open seed 12345.** Load the worksheet. Run `node .agents/skills/verify-matheaufgaben/scripts/drive.mjs goto '/potenzen-2?seed=12345' --text 'Seed: 12345'`. Stdout is `http://127.0.0.1:5199/potenzen-2?seed=12345`.
- **Save the first view.** Save the page text, the snapshot, and the screenshot. Run `node .agents/skills/verify-matheaufgaben/scripts/drive.mjs text > artifacts/verify-matheaufgaben/evidence/potenzen-2-seed/load-a.txt`, then the snapshot command and the screenshot command with `--path artifacts/verify-matheaufgaben/evidence/potenzen-2-seed/page.ax.txt` and `--path artifacts/verify-matheaufgaben/evidence/potenzen-2-seed/page.png`. The text file contains `Seed: 12345` and `http://127.0.0.1:5199/potenzen-2?seed=12345`. It contains `Schreibe als Zehnerpotenz`, `Schreibe mithilfe von Zehnerpotenzen`, `Schreibe ohne Zehnerpotenz`, and `Schreibe die Zahl in Worten`. It contains `100 000 000`, `zehn Millionen`, `100 Milliarden`, `880 000`, `neunundsechzig Millionen`, `10⁰`, and `10¹⁵`. It has no line `10¹ =`. The character `¹` still appears inside exponents such as `10¹⁰`. The snapshot title is `matheaufgaben`. The snapshot contains `heading	Potenzen 2`, `link	← Zurück zur Übersicht`, `spinbutton	Seed eingeben...`, `button	Los`, and `button	Neues Arbeitsblatt`.
- **Reload the same URL.** Load the seed again. Run `node .agents/skills/verify-matheaufgaben/scripts/drive.mjs goto '/potenzen-2?seed=12345' --text 'Seed: 12345'` and `node .agents/skills/verify-matheaufgaben/scripts/drive.mjs text > artifacts/verify-matheaufgaben/evidence/potenzen-2-seed/load-b.txt`. Then run `cmp artifacts/verify-matheaufgaben/evidence/potenzen-2-seed/load-a.txt artifacts/verify-matheaufgaben/evidence/potenzen-2-seed/load-b.txt`. `cmp` exits 0.
- **Open seed 42.** Load the other seed. Run `node .agents/skills/verify-matheaufgaben/scripts/drive.mjs goto '/potenzen-2?seed=42' --text 'Seed: 42'` and `node .agents/skills/verify-matheaufgaben/scripts/drive.mjs text > artifacts/verify-matheaufgaben/evidence/potenzen-2-seed/seed-42.txt`. The file contains `Seed: 42`, `vierhundertsechzigtausend`, and `10⁰`. Run `cmp -s artifacts/verify-matheaufgaben/evidence/potenzen-2-seed/load-a.txt artifacts/verify-matheaufgaben/evidence/potenzen-2-seed/seed-42.txt`. `cmp` exits 1 because the files differ. That exit is the expected result.
- **Open the overview link.** Load `/`. Run `node .agents/skills/verify-matheaufgaben/scripts/drive.mjs goto / --text 'Potenzen 2'`. Choose the Potenzen 2 link. Run `node .agents/skills/verify-matheaufgaben/scripts/drive.mjs click --role link --name 'Potenzen 2 Zehnerpotenzen schreiben, lesen und in Worten angeben'`, then `node .agents/skills/verify-matheaufgaben/scripts/drive.mjs wait-text 'Schreibe als Zehnerpotenz'`, then `node .agents/skills/verify-matheaufgaben/scripts/drive.mjs url > artifacts/verify-matheaufgaben/evidence/potenzen-2-seed/overview-url.txt`. The URL matches `http://127.0.0.1:5199/potenzen-2?seed=` plus digits. The page text contains `Potenzen 2` and `Neues Arbeitsblatt`.

## Gotchas

- The overview link adds a random seed. It is not the proof of seed `12345`.
- Quote the `goto` path. An unquoted `?` is a zsh glob.
- A problem line can split the label and the number across lines. Do not require the single string `a) 100 000 000 =`.
- The seed label alone is not proof. The two text files for seed `12345` must match.
- The print header is absent on screen. Do not look for it in `text` or in the screenshot.
- The app does not write the worksheet to disk. The second load is the second view.
- The superscript `1` is not a legal power line. `10` with no superscript is the line for ten.
