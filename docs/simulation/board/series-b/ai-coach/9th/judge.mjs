// 9th (J477): the blind judge. For 9d's seven people the packet holds two chats (9d's saved prompt-v3 run on the same seed
// and the 9th's); for the thirteen new people, the 9th's alone.
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import * as D from './design.mjs'
import { runJudge } from './judge-lib.mjs'
const dir = dirname(fileURLToPath(import.meta.url))
process.exit(await runJudge({ D, dir, salt: '9th', chatsOf: (id) => [...(D.PAIRED.includes(id) ? [{ id: `9d-${id}`, file: D.baselineFile(id) }] : []), { id: `9th-${id}`, file: `runs/9th-${id}.json` }] }) ? 1 : 0)
