import { describe, expect, it } from 'vitest'
import { CONTRACT, runContract } from './contract.js'
import { MemoryStore } from './memory.js'

describe('the store contract', () => {
  it('the in-memory store passes every check (the Postgres store runs the same list in npm run mb:db-test)', async () => {
    const passed = await runContract({ store: new MemoryStore(), a: 'usr_contractA001', b: 'usr_contractB001', anonymous: 'usr_deleted0000' })
    expect(passed).toHaveLength(CONTRACT.length)
  })
})
