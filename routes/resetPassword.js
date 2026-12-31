import crypto from 'node:crypto'
import express, { Router } from 'express'

import { isWorkingLink, resetPassword } from '../utils/passwordReset.js'
import { readResetPasswordForm, readResetToken } from '../utils/validateAuth.js'
import { brokenLinkPage, donePage, errorPage, formPage } from '../views/resetPage.js'

const router = Router()

router.use((req, res, next) => {
    // Only this page's own style and script may run
    res.locals.nonce = crypto.randomBytes(16).toString('base64')
    res.set({
        'Content-Security-Policy': [
            "default-src 'none'",
            `style-src 'nonce-${res.locals.nonce}'`,
            `script-src 'nonce-${res.locals.nonce}'`,
            "form-action 'self'",
            "base-uri 'none'",
            "frame-ancestors 'none'",
        ].join('; '),
        // The link works like a password, so it is not stored or passed on to other sites
        'Cache-Control': 'no-store',
        'Referrer-Policy': 'no-referrer',
        'X-Content-Type-Options': 'nosniff',
        'X-Robots-Tag': 'noindex',
    })
    next()
})

// Opened from the email. Only looking at the page does not use up the link, because some mail apps open links by themselves.
router.get('/', async (req, res) => {
    const token = readResetToken(req.query)
    if (!token || !(await isWorkingLink(token))) return sendBrokenLink(res)
    res.send(formPage({ token, nonce: res.locals.nonce }))
})

router.post('/', express.urlencoded({ extended: false, limit: '10kb' }), async (req, res) => {
    const token = readResetToken(req.body)
    if (!token || !(await isWorkingLink(token))) return sendBrokenLink(res)

    const { password, errors } = readResetPasswordForm(req.body)
    if (Object.keys(errors).length > 0) {
        return res.status(400).send(formPage({ token, errors, nonce: res.locals.nonce }))
    }

    if (!(await resetPassword(token, password))) return sendBrokenLink(res)

    // A new address, so refreshing the page doesn't send the form again
    res.redirect(303, '/reset-password/done')
})

router.get('/done', (req, res) => {
    res.send(donePage({ nonce: res.locals.nonce }))
})

// People see this one in the browser, so it is a page and not JSON
router.use((err, req, res, next) => {
    if (res.headersSent) return next(err)
    const status = err.status >= 400 && err.status < 500 ? err.status : 500
    if (status === 500) console.error(err)
    res.status(status).send(errorPage({ nonce: res.locals.nonce }))
})

function sendBrokenLink(res) {
    res.status(400).send(brokenLinkPage({ nonce: res.locals.nonce }))
}

export default router
