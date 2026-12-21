import { it } from 'vitest'
import { STATEFLIP_DIMENSIONS, stateFlips } from '/home/user/aureliamobile/src/admin/data/stateFlips'
it('x', () => { console.log(STATEFLIP_DIMENSIONS.map(d=>[d.id,d.code,d.label])); const f=stateFlips(); console.log(f.length, f.filter(x=>!x.id.includes(STATEFLIP_DIMENSIONS.find(d=>d.id===x.dimension)!.code)).map(x=>x.id)) })
