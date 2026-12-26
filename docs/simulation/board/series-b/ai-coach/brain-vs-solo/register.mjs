// Lets plain `node` import the app's own TypeScript brain reader (src/v19/brain.ts, src/v18/safety.ts) with no build:
// Node strips the types; this hook resolves extensionless imports to .ts and serves a .json import as a module.
//   node --import ./docs/simulation/board/series-b/ai-coach/brain-vs-solo/register.mjs <script>
import { register } from 'node:module'
register('./hook.mjs', import.meta.url)
