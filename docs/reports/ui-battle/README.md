# UI battle: design 8 against designs 15, 18 and 21 (J519)

Asked by the business owner (run the new screens against the design system and the early designs, then polish at
scale), turned by the product owner into a "battle" with a document. Nothing in the app is changed here.

| File | What it is |
| --- | --- |
| `PREREG.md` | The method, written and committed before any judging |
| `capture.mjs` | Captures 5 surfaces × 4 designs from a local build and measures each against the tokens |
| `measure.json` | The design-system check, per screen |
| `img/` | The 20 screens (with the staging bar) |
| `battle.mjs` | The line-ups, the four judges' words, and a runner for clean-context judges |
| `pairs.mjs` | The same battle when the judges are run by hand as separate agents |
| `score.mjs` | Counts the votes as `PREREG.md` says; writes `summary.json` |
| `build-pdf.mjs` | Builds `aurelia-ui-battle.pdf`; adds the vote when `summary.json` exists |

## Run it again

```bash
VITE_SITE_PASSWORD=shot npx vite build --outDir <scratch>/build --emptyOutDir
npx vite preview --port 4311 --outDir <scratch>/build &
node docs/reports/ui-battle/capture.mjs 4311 <scratch>/png      # pictures + measure.json
cd / && SCRATCH_9D=<scratch> node <repo>/docs/reports/ui-battle/battle.mjs <scratch>/png/judge <repo>/docs/reports/ui-battle/results.json 4
node docs/reports/ui-battle/score.mjs
node docs/reports/ui-battle/build-pdf.mjs
```

Judges by hand instead of `battle.mjs`: `node pairs.mjs make <scratch>/png/judge <scratch>/pairs`, give each judge
one folder (`L01` … `L30`) and the words from `node pairs.mjs brief <judge>`, save the answer to a file, then
`node pairs.mjs add results.json L01 <judge> <answer-file>`. 30 folders × 4 judges = 120 answers.

## State

The design-system check is done. **The blind vote has not been run**: the judge processes were not allowed to start
in the session that built this. `results.json` and `summary.json` do not exist yet, and the PDF says so on page 1.
