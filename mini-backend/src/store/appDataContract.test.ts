import { describe, expect, it } from 'vitest'
import { APP_DATA_CONTRACT, runAppDataContract } from './appDataContract.js'
import { MemoryAppData } from './memoryAppData.js'

describe('the app data contract', () => {
  it('the in-memory implementation passes every check (the Postgres one runs the same list in npm run mb:db-test)', async () => {
    const passed = await runAppDataContract({ data: new MemoryAppData(), a: 'usr_appdataA001', b: 'usr_appdataB001' })
    expect(passed).toHaveLength(APP_DATA_CONTRACT.length)
  })
})
