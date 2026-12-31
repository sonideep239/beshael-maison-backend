import crypto from 'node:crypto'
import jwt from 'jsonwebtoken'

import Session from '../models/Session.js'

const ACCESS_TOKEN_LIFE = '15m'
const SESSION_LIFE_MS = 30 * 24 * 60 * 60 * 1000 // 30 days

export function createAccessToken(user) {
    return jwt.sign({}, process.env.JWT_SECRET, {
        subject: user.id,
        expiresIn: ACCESS_TOKEN_LIFE,
        algorithm: 'HS256',
    })
}

// Returns the user id inside the token, and when it was made (in seconds). Throws when the token is wrong or expired.
export function readAccessToken(token) {
    const { sub, iat } = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] })
    return { userId: sub, issuedAt: iat }
}

// For refresh tokens and reset links
export function createRandomToken() {
    return crypto.randomBytes(32).toString('base64url')
}

export function hashToken(token) {
    return crypto.createHash('sha256').update(token).digest('hex')
}

// Signs the user in on one phone
export async function startSession(user) {
    const refreshToken = createRandomToken()
    await Session.create({
        user: user._id,
        tokenHash: hashToken(refreshToken),
        expiresAt: new Date(Date.now() + SESSION_LIFE_MS),
    })
    return { accessToken: createAccessToken(user), refreshToken }
}
