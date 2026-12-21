// The world registry (J444): who a run is about (personas, needs, data sources) and the reality they live in (our rules
// and every registered assumption, ../../assumptions/ASSUMPTIONS.json). A new assumption = a module here AND its entry
// in the assumption registry, committed alone before the run that uses it (J430).
import { registry } from '../registry.mjs'
import personas from './personas.mjs'
import needs from './needs.mjs'
import lifeEvents from './life-events.mjs'
import realAnswers from './real-answers.mjs'
import dataSources from './data-sources.mjs'
import asIs from './as-is.mjs'
import aResp from './a-resp.mjs'
import aCard from './a-card.mjs'
import aPace from './a-pace.mjs'
import aDay from './a-day.mjs'
import aCohort from './a-cohort.mjs'
import personaPsychology from './persona-psychology.mjs'

export const WORLD = registry('world', [personas, needs, dataSources, lifeEvents, realAnswers, asIs, aResp, aCard, aPace, aDay, aCohort, personaPsychology])
for (const m of Object.values(WORLD)) if (!['people', 'reality'].includes(m.worldKind)) throw new Error(`world/${m.id}: worldKind is people or reality`)
