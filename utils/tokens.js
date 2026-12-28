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

// Returns the user id inside the token. Throws when the token is wrong or expired.
export function readAccessToken(token) {
    return jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] }).sub
}

export function hashRefreshToken(token) {
    return crypto.createHash('sha256').update(token).digest('hex')
}

// Signs the user in on one phone
export async function startSession(user) {
    const refreshToken = crypto.randomBytes(32).toString('base64url')
    await Session.create({
        user: user._id,
        tokenHash: hashRefreshToken(refreshToken),
        expiresAt: new Date(Date.now() + SESSION_LIFE_MS),
    })
    return { accessToken: createAccessToken(user), refreshToken }
}
