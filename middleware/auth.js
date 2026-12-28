import { ipKeyGenerator, rateLimit } from 'express-rate-limit'

import User from '../models/User.js'
import HttpError from '../utils/HttpError.js'
import { readAccessToken } from '../utils/tokens.js'

// Only for signed-in people. Puts the account on req.user.
export async function requireAuth(req, res, next) {
    const [scheme, token] = (req.get('Authorization') ?? '').split(' ')
    if (scheme !== 'Bearer' || !token) throw new HttpError(401, 'Please sign in')

    let userId
    try {
        userId = readAccessToken(token)
    } catch {
        throw new HttpError(401, 'Your session has expired')
    }

    // Read from the database every time, so a changed role or deleted account counts at once
    const user = await User.findById(userId)
    if (!user) throw new HttpError(401, 'Please sign in')

    req.user = user
    next()
}

// Use after requireAuth, on routes only admins may call
export function requireAdmin(req, res, next) {
    if (req.user.role !== 'admin') throw new HttpError(403, 'Only an admin can do this')
    next()
}

// 5 wrong passwords for one email from one address, then a wait of up to 15 minutes
export const limitWrongLogins = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: req => {
        const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : ''
        return `${ipKeyGenerator(req.ip)}|${email}`
    },
    // Only a wrong email or password counts as a try
    skipSuccessfulRequests: true,
    requestWasSuccessful: (req, res) => res.statusCode !== 401,
    handler: (req, res) => {
        const minutes = Math.max(1, Math.ceil((req.rateLimit.resetTime - Date.now()) / 60000))
        res.status(429).json({
            message: `Too many wrong tries. Try again in ${minutes} ${minutes === 1 ? 'minute' : 'minutes'}.`,
        })
    },
})
