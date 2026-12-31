import nodemailer from 'nodemailer'

const SENDER_NAME = 'Beshael Maison'

const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env
const missing = ['APP_URL', 'SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASS'].filter(name => !process.env[name])

// False until .env has everything that emails need
export const canSendMail = missing.length === 0

const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT),
    secure: Number(SMTP_PORT) === 465,
    requireTLS: true, // on other ports: never send the password unencrypted
    auth: { user: SMTP_USER, pass: SMTP_PASS },
    connectionTimeout: 15 * 1000,
    greetingTimeout: 15 * 1000,
    socketTimeout: 30 * 1000,
})

export function sendMail({ to, subject, text, html }) {
    return transporter.sendMail({ from: { name: SENDER_NAME, address: SMTP_USER }, to, subject, text, html })
}

// Signs in to the mailbox when the server starts, so a wrong password shows up at once
export async function checkMail() {
    if (!canSendMail) {
        console.warn(`Emails are OFF. Missing from .env: ${missing.join(', ')}`)
        return
    }
    try {
        await transporter.verify()
        console.log(`Emails are on, sent from ${SMTP_USER}`)
    } catch (err) {
        console.error(`Emails do NOT work. The mail server said: ${err.message}`)
    }
}
