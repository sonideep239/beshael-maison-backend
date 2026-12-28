import HttpError from '../utils/HttpError.js'

export function notFound(req, res) {
    res.status(404).json({ message: 'Route not found' })
}

// Every error leaves the API as { message, errors? }. Express needs all 4 arguments to treat this as an error handler.
export function handleError(err, req, res, next) {
    if (res.headersSent) return next(err)

    if (err instanceof HttpError) {
        return res.status(err.status).json({ message: err.message, errors: err.errors })
    }
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({ message: 'The request is not valid JSON' })
    }
    if (err.type === 'entity.too.large') {
        return res.status(413).json({ message: 'The request is too large' })
    }

    console.error(err)
    res.status(500).json({ message: 'Something went wrong. Please try again.' })
}
