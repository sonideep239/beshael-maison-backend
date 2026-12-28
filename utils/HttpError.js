// An error whose message is safe to show in the app. `errors` holds one message per form field.
export default class HttpError extends Error {
    constructor(status, message, errors) {
        super(message)
        this.status = status
        this.errors = errors
    }
}
