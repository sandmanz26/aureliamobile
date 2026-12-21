import { it } from 'vitest'
import { progressModel } from '/home/user/aureliamobile/src/lib/progressModel'
it('p', () => { const m = progressModel([]); console.log(JSON.stringify({...m, path: m.path.slice(0,6)}, null, 0)) })
