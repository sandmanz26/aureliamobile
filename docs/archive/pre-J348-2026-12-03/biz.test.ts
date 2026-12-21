import { it } from 'vitest'
import { baseAkps } from '../../../../../../home/user/aureliamobile/src/admin/data/akps'
it('x', () => {
  const b = baseAkps().filter((a) => a.family === 'business')
  console.log(b.length)
  for (const a of b) console.log([a.id, a.layer, a.name, a.source.slice(0,50), (a.usedFor??'').slice(0,60)].join(' | '))
})
