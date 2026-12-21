// Every run of Series B as a config (J444), oldest first. `template` says how it is made: 'attempt-vs-best' (made by the
// library from this config) or 'legacy' (its own generator, kept byte-identical by `run.mjs --check`). Configs are keyed
// by `key` (the run file's suffix: seriesB-iteration<key>.json) and a baseline names another config's key.
import c1 from './1st.mjs'
import c2 from './2nd.mjs'
import c3 from './3rd.mjs'
import c4 from './4th.mjs'
import c5 from './5th.mjs'
import c6 from './6th.mjs'
import c5b from './5b.mjs'
import c7a1 from './7a1.mjs'
import c8a1 from './8a1.mjs'
import dry from './dry-run.mjs'
import psychBridge from './psych-bridge.mjs'
import nine from './9-psych.mjs'
import nineReady from './9-ready.mjs'
import appDry from './app-dry.mjs'
import nineApp from './9-app-ready.mjs'

export const CONFIGS = Object.fromEntries([c1, c2, c3, c4, c5, c6, c5b, c7a1, c8a1].map((c) => [c.key, c]))
/** Configs that are not runs (examples, dry runs): resolvable by key, never on the board. */
export const EXAMPLES = { [dry.key]: dry, 'psych-bridge': psychBridge, [nine.key]: nine, [nineReady.key]: nineReady, [appDry.key]: appDry, [nineApp.key]: nineApp }
export const configOf = (key) => CONFIGS[key] ?? EXAMPLES[key] ?? (() => { throw new Error(`no config "${key}"; known: ${[...Object.keys(CONFIGS), ...Object.keys(EXAMPLES)].join(', ')}`) })()
