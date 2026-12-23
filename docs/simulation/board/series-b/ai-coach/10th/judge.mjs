// 10th (J478): the blind judge, 9c's rubric. Main packets: every person's 9th and 10th chats on seed 9d, with 9d's for its
// seven. `--fresh`: the seven on the fresh seed, the 9th's coach against the 10th's (written to fresh/judge/).
import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import * as D from './design.mjs'
import { runJudge } from '../9th/judge-lib.mjs'
const here = dirname(fileURLToPath(import.meta.url))
const fresh = process.argv.includes('--fresh')
const dir = fresh ? resolve(here, 'fresh') : here
mkdirSync(dir, { recursive: true })
const chatsOf = fresh
  ? (id) => (D.PAIRED.includes(id) ? [{ id: `9th-${id}`, file: `../runs/9th-f10-${id}.json` }, { id: `10th-${id}`, file: `../runs/10th-f10-${id}.json` }] : [])
  : (id) => [...(D.PAIRED.includes(id) ? [{ id: `9d-${id}`, file: D.baselineFile(id) }] : []), { id: `9th-${id}`, file: `../9th/runs/9th-${id}.json` }, { id: `10th-${id}`, file: `runs/10th-${id}.json` }]
process.exit(await runJudge({ D, dir, salt: fresh ? '10th-fresh' : '10th', chatsOf }) ? 1 : 0)
