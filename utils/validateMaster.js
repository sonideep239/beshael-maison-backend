import { text, throwIfAny } from './validate.js'

const MAX_NAME = 40
const MAX_EXAMPLES = 200 // all examples together, joined with ", " as the app shows them

// Removes spaces at both ends and turns several spaces into one, same as the app
const tidy = value => text(value).replace(/\s+/g, ' ')

export function readJewelleryTypeForm(body = {}) {
    const name = tidy(body.name)
    const errors = {}

    checkName(name, errors)

    throwIfAny(errors)
    return { name }
}

export function readVariableForm(body = {}) {
    const name = tidy(body.name)
    const { examples: sent = [] } = body
    const errors = {}
    let examples = []

    checkName(name, errors)

    if (!Array.isArray(sent) || sent.some(example => typeof example !== 'string')) {
        errors.examples = 'Examples must be a list of text'
    } else {
        examples = tidyExamples(sent)
        if (examples.join(', ').length > MAX_EXAMPLES) errors.examples = `Use ${MAX_EXAMPLES} characters or fewer`
    }

    throwIfAny(errors)
    return { name, examples }
}

function checkName(name, errors) {
    if (!name) errors.name = 'Enter a name'
    else if (name.length > MAX_NAME) errors.name = `Use ${MAX_NAME} characters or fewer`
}

// Drops empty examples and repeats. "ruby" after "Ruby" is a repeat, and the first one stays.
function tidyExamples(examples) {
    const byLowerCase = new Map()
    for (const example of examples.map(tidy)) {
        const key = example.toLowerCase()
        if (example && !byLowerCase.has(key)) byLowerCase.set(key, example)
    }
    return [...byLowerCase.values()]
}
