import bcrypt from 'bcryptjs'
import { Router } from 'express'

import { limitWrongLogins, requireAuth } from '../middleware/auth.js'
import Session from '../models/Session.js'
import User from '../models/User.js'
import HttpError from '../utils/HttpError.js'
import { createAccessToken, hashRefreshToken, startSession } from '../utils/tokens.js'
import { readLoginForm, readRefreshToken, readRegisterForm } from '../utils/validateAuth.js'

const HASH_ROUNDS = 12
const DUPLICATE_KEY = 11000

// Compared against when the email is unknown, so both kinds of wrong login take the same time
const UNKNOWN_USER_HASH = await bcrypt.hash('no account has this password', HASH_ROUNDS)

const router = Router()

// Create account: always a normal user, signed in straight away
router.post('/register', async (req, res) => {
    const { name, email, mobile, password } = readRegisterForm(req.body)

    if (await User.exists({ email })) throw emailTaken()
    const passwordHash = await bcrypt.hash(password, HASH_ROUNDS)

    let user
    try {
        user = await User.create({ name, email, mobile, passwordHash })
    } catch (err) {
        // Two requests with the same email at the same moment
        if (err.code === DUPLICATE_KEY) throw emailTaken()
        throw err
    }

    res.status(201).json({ user: user.toPublic(), ...(await startSession(user)) })
})

router.post('/login', limitWrongLogins, async (req, res) => {
    const { email, password } = readLoginForm(req.body)

    const user = await User.findOne({ email }).select('+passwordHash')
    const passwordIsRight = await bcrypt.compare(password, user?.passwordHash ?? UNKNOWN_USER_HASH)
    if (!user || !passwordIsRight) throw new HttpError(401, 'Email or password is incorrect')

    res.json({ user: user.toPublic(), ...(await startSession(user)) })
})

// Swaps a refresh token for a new access token
router.post('/refresh', async (req, res) => {
    const tokenHash = hashRefreshToken(readRefreshToken(req.body))

    const session = await Session.findOne({ tokenHash, expiresAt: { $gt: new Date() } }).populate('user')
    if (!session?.user) throw new HttpError(401, 'Please sign in again')

    res.json({ accessToken: createAccessToken(session.user) })
})

// Needs only the refresh token, so signing out still works after the access token has expired
router.post('/logout', async (req, res) => {
    await Session.deleteOne({ tokenHash: hashRefreshToken(readRefreshToken(req.body)) })
    res.json({ message: 'Signed out' })
})

router.get('/me', requireAuth, (req, res) => {
    res.json({ user: req.user.toPublic() })
})

function emailTaken() {
    const message = 'An account with this email already exists'
    return new HttpError(409, message, { email: message })
}

export default router
