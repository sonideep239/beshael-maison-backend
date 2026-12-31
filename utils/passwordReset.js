import PasswordReset from '../models/PasswordReset.js'
import Session from '../models/Session.js'
import User from '../models/User.js'
import { resetEmail } from '../views/resetEmail.js'
import { sendMail } from './mailer.js'
import { hashPassword } from './passwords.js'
import { createRandomToken, hashToken } from './tokens.js'

const LINK_LIFE_MINUTES = 30

const workingLink = token => ({ tokenHash: hashToken(token), expiresAt: { $gt: new Date() } })

// Does nothing when no account uses the email
export async function sendResetLink(email) {
    const user = await User.findOne({ email })
    if (!user) return

    const token = createRandomToken()
    await PasswordReset.updateOne(
        { user: user._id },
        { tokenHash: hashToken(token), expiresAt: new Date(Date.now() + LINK_LIFE_MINUTES * 60 * 1000) },
        { upsert: true },
    )

    const link = new URL('/reset-password', process.env.APP_URL)
    link.searchParams.set('token', token)
    await sendMail({ to: user.email, ...resetEmail(link.href, LINK_LIFE_MINUTES) })
}

export async function isWorkingLink(token) {
    return Boolean(await PasswordReset.exists(workingLink(token)))
}

// Saves the new password and signs the user out on every phone. False when the link doesn't work any more.
export async function resetPassword(token, password) {
    const passwordHash = await hashPassword(password)

    // Finding and deleting is one step, so a link can never be used twice
    const reset = await PasswordReset.findOneAndDelete(workingLink(token))
    if (!reset) return false

    const user = await User.findByIdAndUpdate(reset.user, { passwordHash, passwordChangedAt: new Date() })
    if (!user) return false

    await Session.deleteMany({ user: user._id })
    return true
}
