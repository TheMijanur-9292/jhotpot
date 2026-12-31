import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'

const N = 2 ** 16, r = 8, p = 1, keyLength = 64

const derive = (password: string, salt: Buffer) =>
  new Promise<Buffer>((resolve, reject) =>
    scrypt(password.normalize('NFC'), salt, keyLength, { N, r, p, maxmem: 256 * N * r }, (error, key) =>
      error ? reject(error) : resolve(key)))

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16)
  return `${salt.toString('base64')}.${(await derive(password, salt)).toString('base64')}`
}

export async function checkPassword(password: string, stored: string): Promise<boolean> {
  const [salt, key] = stored.split('.').map(part => Buffer.from(part, 'base64'))
  return timingSafeEqual(await derive(password, salt), key)
}
