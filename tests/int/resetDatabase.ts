import type { Payload } from 'payload'

import { migrations } from '../../src/migrations'

/** Rebuilds the test database from the migrations. Refuses any other database. */
export const resetDatabase = async (payload: Payload) => {
  const db = payload.db as unknown as {
    dropDatabase: (args: { adapter: unknown }) => Promise<void>
    migrate: (args: { migrations: unknown }) => Promise<void>
    poolOptions: { connectionString: string }
  }
  if (!db.poolOptions.connectionString.endsWith('_test')) throw new Error('Not the test database')

  await db.dropDatabase({ adapter: payload.db })
  await db.migrate({ migrations })
}
