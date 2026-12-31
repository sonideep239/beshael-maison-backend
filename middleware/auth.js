import { ipKeyGenerator, rateLimit } from 'express-rate-limit'

import User from '../models/User.js'
import HttpError from '../utils/HttpError.js'
import { readAccessToken } from '../utils/tokens.js'
import { text } from '../utils/validate.js'

const WINDOW_MS = 15 * 60 * 1000 // 15 minutes

const readEmail = req => text(req.body?.email).toLowerCase()

// Only for signed-in people. Puts the account on req.user.
export async function requireAuth(req, res, next) {
    const [scheme, token] = (req.get('Authorization') ?? '').split(' ')
    if (scheme !== 'Bearer' || !token) throw new HttpError(401, 'Please sign in')

    let userId, issuedAt
    try {
        ;({ userId, issuedAt } = readAccessToken(token))
    } catch {
        throw new HttpError(401, 'Your session has expired')
    }

    // Read from the database every time, so a changed role or deleted account counts at once
    const user = await User.findById(userId)
    if (!user) throw new HttpError(401, 'Please sign in')

    // A password reset signs everyone out, also when the access token still has a few minutes left
    if (user.passwordChangedAt && issuedAt < Math.floor(user.passwordChangedAt.getTime() / 1000)) {
        throw new HttpError(401, 'Your session has expired')
    }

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
    windowMs: WINDOW_MS,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: async req => {
        const email = readEmail(req)
        // A reset password starts a new count, so nobody is still blocked after resetting it
        const user = await User.findOne({ email }).select('passwordChangedAt')
        return `${ipKeyGenerator(req.ip)}|${email}|${user?.passwordChangedAt?.getTime() ?? ''}`
    },
    // Only a wrong email or password counts as a try
    skipSuccessfulRequests: true,
    requestWasSuccessful: (req, res) => res.statusCode !== 401,
    handler: tellToWait('Too many wrong tries.'),
})

// Two limits for reset emails. They count every email the same, so they don't show which ones have an account.
export const limitResetEmails = [
    // 20 from one address, so nobody can use the mailbox to send lots of emails
    rateLimit({
        windowMs: WINDOW_MS,
        limit: 20,
        standardHeaders: true,
        legacyHeaders: false,
        handler: tellToWait('Too many requests.'),
    }),
    // 3 to one email, wherever they come from, so nobody can fill someone's inbox
    rateLimit({
        windowMs: WINDOW_MS,
        limit: 3,
        standardHeaders: true,
        legacyHeaders: false,
        keyGenerator: req => readEmail(req) || ipKeyGenerator(req.ip),
        handler: tellToWait('Too many requests for this email.'),
    }),
]

function tellToWait(problem) {
    return (req, res) => {
        const minutes = Math.max(1, Math.ceil((req.rateLimit.resetTime - Date.now()) / 60000))
        res.status(429).json({
            message: `${problem} Try again in ${minutes} ${minutes === 1 ? 'minute' : 'minutes'}.`,
        })
    }
}
