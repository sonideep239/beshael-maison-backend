import { isDisposableEmailDomain } from 'disposable-email-domains-js'

// Temporary email domains the package's list misses. Add more here when you find them.
const EXTRA_DOMAINS = ['tempmail.com', 'cool.fr.nf']

// True for services like yopmail and mailinator, and for their subdomains
export function isTemporaryEmail(email) {
    const domain = email.split('@').pop().toLowerCase()
    return (
        isDisposableEmailDomain(domain) ||
        EXTRA_DOMAINS.some(extra => domain === extra || domain.endsWith(`.${extra}`))
    )
}
