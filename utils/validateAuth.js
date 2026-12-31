import HttpError from './HttpError.js'
import { isTemporaryEmail } from './temporaryEmail.js'
import { text, throwIfAny } from './validate.js'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@.]+$/
const MIN_PASSWORD = 8
const MAX_PASSWORD_BYTES = 72 // bcrypt ignores everything after this

// Letters, numbers, - and _ only, as createRandomToken makes them
const RESET_TOKEN_PATTERN = /^[\w-]{43}$/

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

    const passwordProblem = findPasswordProblem(password)
    if (passwordProblem) errors.password = passwordProblem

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

export function readForgotPasswordForm(body = {}) {
    const email = text(body.email).toLowerCase()
    const errors = {}

    if (!email) errors.email = 'Enter your email address'
    else if (email.length > 254 || !EMAIL_PATTERN.test(email)) errors.email = 'Enter a valid email address'

    throwIfAny(errors)
    return { email }
}

// For the page in the browser, which shows the errors itself
export function readResetPasswordForm(body = {}) {
    const password = rawText(body.password)
    const errors = {}

    const passwordProblem = findPasswordProblem(password)
    if (passwordProblem) errors.password = passwordProblem
    else if (rawText(body.confirmPassword) !== password) errors.confirmPassword = 'The passwords do not match'

    return { password, errors }
}

// Empty when it can't be a token
export function readResetToken(source = {}) {
    const token = text(source.token)
    return RESET_TOKEN_PATTERN.test(token) ? token : ''
}

export function readRefreshToken(body = {}) {
    const refreshToken = text(body.refreshToken)
    if (!refreshToken) throw new HttpError(400, 'refreshToken is required')
    return refreshToken
}

// The rules for a new password. Undefined when it is fine.
function findPasswordProblem(password) {
    if (password.length < MIN_PASSWORD) return `Use at least ${MIN_PASSWORD} characters`
    if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) return 'Include at least one letter and one number'
    if (Buffer.byteLength(password) > MAX_PASSWORD_BYTES) return 'This password is too long'
}
