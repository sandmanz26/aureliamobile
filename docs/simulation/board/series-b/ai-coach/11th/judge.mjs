// 11th (J492): 9c's blind judge, one packet per person with the 10th's saved chat and the 11th's, labels by hash.
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import * as D from './design.mjs'
import { runJudge } from '../9th/judge-lib.mjs'
const dir = dirname(fileURLToPath(import.meta.url))
process.exit(await runJudge({ D, dir, salt: '11th', chatsOf: (id) => [{ id: `10th-${id}`, file: `../10th/runs/10th-${id}.json` }, { id: `11th-${id}`, file: `runs/11th-${id}.json` }] }) ? 1 : 0)
