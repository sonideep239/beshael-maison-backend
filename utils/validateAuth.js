import HttpError from './HttpError.js'
import { isTemporaryEmail } from './temporaryEmail.js'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@.]+$/
const MIN_PASSWORD = 8
const MAX_PASSWORD_BYTES = 72 // bcrypt ignores everything after this

const text = value => (typeof value === 'string' ? value.trim() : '')
const rawText = value => (typeof value === 'string' ? value : '')

// Same rules as the app's Create Account screen
export function readRegisterForm(body = {}) {
    const name = text(body.name)
    const email = text(body.email).toLowerCase()
    const mobile = text(body.mobile).replace(/[\s-]/g, '').replace(/^\+91/, '')
    const password = rawText(body.password)
    const errors = {}

    if (!name) errors.name = 'Enter your full name'
    else if (name.length > 80) errors.name = 'Use 80 characters or fewer'

    if (!email) errors.email = 'Enter your email address'
    else if (email.length > 254 || !EMAIL_PATTERN.test(email)) errors.email = 'Enter a valid email address'
    else if (isTemporaryEmail(email)) errors.email = 'Temporary email addresses are not allowed'

    if (!/^\d{10}$/.test(mobile)) errors.mobile = 'Enter a 10-digit mobile number'

    if (password.length < MIN_PASSWORD) errors.password = `Use at least ${MIN_PASSWORD} characters`
    else if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
        errors.password = 'Include at least one letter and one number'
    } else if (Buffer.byteLength(password) > MAX_PASSWORD_BYTES) errors.password = 'This password is too long'

    throwIfAny(errors)
    return { name, email, mobile, password }
}

export function readLoginForm(body = {}) {
    const email = text(body.email).toLowerCase()
    const password = rawText(body.password)
    const errors = {}

    if (!email) errors.email = 'Enter your email address'
    if (!password) errors.password = 'Enter your password'

    throwIfAny(errors)
    return { email, password }
}

export function readRefreshToken(body = {}) {
    const refreshToken = text(body.refreshToken)
    if (!refreshToken) throw new HttpError(400, 'refreshToken is required')
    return refreshToken
}

// `message` is the first problem, for the app's pop-up; `errors` has them all by field
function throwIfAny(errors) {
    const [first] = Object.values(errors)
    if (first) throw new HttpError(400, first, errors)
}
