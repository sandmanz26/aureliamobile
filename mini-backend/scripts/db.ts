// The Postgres driver, kept out of src/ (the same split as the AI provider in provider.ts): src/store/postgres.ts
// talks to the `Db` port, and this file is the only place that imports the driver.
//
// The API connects as ONE login role that is a member of the four working roles and owns nothing. Each piece of
// work is one transaction that first drops to the working role (`set local role`) and names the person
// (`app.user_id`), so row-level security decides what it can see. Both end with the transaction.

import pg from 'pg'
import type { Db, DbRole } from '../src/store/postgres.js'

const ROLE: Record<DbRole, string> = { app: 'aurelia_app', admin: 'aurelia_admin', reviewer: 'aurelia_reviewer', job: 'aurelia_job' }

export function pgDb(pool: pg.Pool): Db {
  return {
    async run(as, work) {
      const client = await pool.connect()
      try {
        await client.query('begin')
        await client.query(`set local role ${ROLE[as.role]}`)
        await client.query("select set_config('app.user_id', $1, true)", [as.userId ?? ''])
        const out = await work({ query: async (text, params) => (await client.query(text, params as unknown[])).rows })
        await client.query('commit')
        return out
      } catch (e) {
        await client.query('rollback').catch(() => undefined)
        throw e
      } finally {
        client.release()
      }
    },
  }
}

/** `DATABASE_URL`, or the standard PG* variables when it is not set. Never a value from a file in the repository. */
export function poolFromEnv(env: NodeJS.ProcessEnv = process.env) {
  // Dates come back as text the store turns into ISO itself; numerics as text it turns into numbers.
  return new pg.Pool(env.DATABASE_URL ? { connectionString: env.DATABASE_URL, max: 5 } : { max: 5 })
}
