// Applies db/migrations/*.sql in name order, each once, each in its own transaction.
import { readdir, readFile } from 'node:fs/promises'
import pg from 'pg'

const url = process.env.DATABASE_URL
if (!url) throw new Error('DATABASE_URL is missing. Copy .env.example to .env first.')

const db = new pg.Client({ connectionString: url })
await db.connect()
try {
  await db.query('create table if not exists migrations (name text primary key, applied_at timestamptz not null default now())')
  const done = new Set((await db.query('select name from migrations')).rows.map(r => r.name))
  const dir = new URL('../db/migrations/', import.meta.url)
  for (const file of (await readdir(dir)).filter(f => f.endsWith('.sql')).sort()) {
    if (done.has(file)) continue
    await db.query('begin')
    try {
      await db.query(await readFile(new URL(file, dir), 'utf8'))
      await db.query('insert into migrations (name) values ($1)', [file])
      await db.query('commit')
      console.log('applied', file)
    } catch (error) {
      await db.query('rollback')
      throw error
    }
  }
  console.log('database is up to date')
} finally {
  await db.end()
}
