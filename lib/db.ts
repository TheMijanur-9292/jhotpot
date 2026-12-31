import pg from 'pg'

pg.types.setTypeParser(1700, Number) // numeric(12,2) fits a double exactly enough for display and sums
pg.types.setTypeParser(1082, String) // dates stay 'YYYY-MM-DD', with no time zone shift

const globalDb = globalThis as { jhotpotPool?: pg.Pool }

// Created on first use, so a build without DATABASE_URL still works.
export function pool(): pg.Pool {
  if (!globalDb.jhotpotPool) {
    const connectionString = process.env.DATABASE_URL
    if (!connectionString) throw new Error('DATABASE_URL is missing')
    globalDb.jhotpotPool = new pg.Pool({ connectionString, max: 5 })
    // Neon closes idle connections; without a listener that would crash the process.
    globalDb.jhotpotPool.on('error', error => console.error('idle database connection', error.message))
  }
  return globalDb.jhotpotPool
}

export async function rows<T>(text: string, values: unknown[] = []): Promise<T[]> {
  return (await pool().query(text, values)).rows as T[]
}

export async function transaction<T>(work: (client: pg.PoolClient) => Promise<T>): Promise<T> {
  const client = await pool().connect()
  try {
    await client.query('begin')
    const result = await work(client)
    await client.query('commit')
    return result
  } catch (error) {
    await client.query('rollback')
    throw error
  } finally {
    client.release()
  }
}

export const pgCode = (error: unknown) => (error as { code?: string } | null)?.code
export const isUuid = (id: string) => /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)

/** True when the row is still referenced elsewhere, for example by a payment. */
export async function inUse(work: Promise<unknown>): Promise<boolean> {
  try {
    await work
    return false
  } catch (error) {
    if (pgCode(error) === '23503') return true
    throw error
  }
}
