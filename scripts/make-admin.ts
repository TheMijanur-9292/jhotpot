// npm run make-admin -- you@example.com   Lets that login open /admin.
import { pool, rows } from '../lib/db.ts'

const email = process.argv[2]?.toLowerCase()
if (!email) throw new Error('Usage: npm run make-admin -- you@example.com')
const done = await rows('update users set is_admin = true where email = $1 returning id', [email])
console.log(done.length ? `${email} can now open /admin` : `No login with ${email}. Sign up on the site first.`)
await pool().end()
