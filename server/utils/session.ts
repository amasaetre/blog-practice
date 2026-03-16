import { SignJWT, jwtVerify } from 'jose'
import { deleteCookie, getCookie, setCookie } from 'h3'
import type { H3Event } from 'h3'

const COOKIE_NAME = 'session'
const SESSION_DAYS = 7
const JWT_ALG = 'HS256'
const JWT_ISSUER = 'nuxt-blog'
const JWT_AUDIENCE = 'nuxt-blog-users'

interface SessionPayload {
  userId: number
}

const makeSecret = (secret: string) => new TextEncoder().encode(secret)

export const setSessionCookie = async (event: H3Event, userId: number, secret: string) => {
  const exp = Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000
  const token = await new SignJWT({ userId: String(userId) })
    .setProtectedHeader({ alg: JWT_ALG })
    .setIssuer(JWT_ISSUER)
    .setAudience(JWT_AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DAYS}d`)
    .sign(makeSecret(secret))

  setCookie(event, COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    expires: new Date(exp)
  })
}

export const clearSessionCookie = (event: H3Event) => {
  deleteCookie(event, COOKIE_NAME, { path: '/' })
}

export const getSessionUserId = async (event: H3Event, secret: string): Promise<number | null> => {
  const raw = getCookie(event, COOKIE_NAME)
  if (!raw) return null

  try {
    const { payload } = await jwtVerify(raw, makeSecret(secret), {
      algorithms: [JWT_ALG],
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE
    })
    const parsed = payload as unknown as SessionPayload
    const userId = Number(parsed?.userId)
    if (!Number.isInteger(userId) || userId <= 0) {
      return null
    }
    return userId
  } catch {
    return null
  }
}
