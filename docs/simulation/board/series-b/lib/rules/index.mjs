// The rules registry (J444): how a step is judged. Any change to a rule or the seed count is re-checked with a power check
// first (J420), and a rule is pre-registered before the run it judges.
import { registry } from '../registry.mjs'
import v2 from './v2.mjs'
import v3 from './v3.mjs'
import v31 from './v3.1.mjs'
import exactNull from './exact-null.mjs'
import signHolm from './sign-holm.mjs'
import confirmation from './confirmation.mjs'

export const RULES = registry('rules', [v2, v3, v31, exactNull, signHolm, confirmation])
