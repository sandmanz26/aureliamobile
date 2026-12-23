// Lets plain `node` run the mini backend's TypeScript scripts with no build step and no extra package:
// Node 22.18+ strips types itself; this hook only maps the source's `./x.js` imports to `./x.ts`
// (the TypeScript "bundler" convention the folder uses). Used by the mb:* scripts in package.json.
import { register } from 'node:module'

register('./ts-resolve.mjs', import.meta.url)
