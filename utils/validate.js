import HttpError from './HttpError.js'

export const text = value => (typeof value === 'string' ? value.trim() : '')

// `message` is the first problem, for the app's pop-up; `errors` has them all by field
export function throwIfAny(errors) {
    const [first] = Object.values(errors)
    if (first) throw new HttpError(400, first, errors)
}
