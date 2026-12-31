import { text, throwIfAny } from './validate.js'

const LABOUR_MODES = ['perGram', 'percent', 'perPiece']
const ROUND_OFFS = ['none', 'one', 'ten']
const ACCOUNT_TYPES = ['current', 'savings']
const MAX_NAME = 80 // also for the account holder and the branch

const HSN_PATTERN = /^\d{4}(\d{2}){0,2}$/

// 2-digit state code, 10-character PAN, entity number, "Z", check character. Same as the app.
const GSTIN_PATTERN = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/

const ACCOUNT_NUMBER_PATTERN = /^\d{9,18}$/

// 4-letter bank code, a zero, 6-character branch code. Same as the app.
const IFSC_PATTERN = /^[A-Z]{4}0[A-Z0-9]{6}$/

// Only real numbers count: "1500" in quotes is text
const isAmount = value => Number.isFinite(value) && value >= 0
const hasMoreDecimals = (value, max) => Number(value.toFixed(max)) !== value

// One check for each section, with the same messages as the app's Configuration screen

export function readLabourForm(body = {}) {
    const { mode } = body
    const { perGram, percent, perPiece } = body.amounts ?? {}
    const errors = {}

    if (!LABOUR_MODES.includes(mode)) errors.mode = 'Choose a labour type'
    checkRupees('perGram', perGram, errors)
    checkPercent('percent', percent, errors)
    if (!errors.percent && hasMoreDecimals(percent, 3)) errors.percent = 'Can’t have more than 3 decimals'
    checkRupees('perPiece', perPiece, errors)

    throwIfAny(errors)
    return { mode, amounts: { perGram, percent, perPiece } }
}

export function readGstForm(body = {}) {
    const { ratePercent } = body
    const hsnCode = text(body.hsnCode) // text, because some HSN codes start with 0
    const errors = {}

    checkPercent('ratePercent', ratePercent, errors)
    if (!HSN_PATTERN.test(hsnCode)) errors.hsnCode = 'Enter a 4, 6 or 8 digit HSN code'

    throwIfAny(errors)
    return { ratePercent, hsnCode }
}

export function readChargesForm(body = {}) {
    const { hallmarkPerPiece, roundOff } = body
    const errors = {}

    checkRupees('hallmarkPerPiece', hallmarkPerPiece, errors)
    if (!ROUND_OFFS.includes(roundOff)) errors.roundOff = 'Choose how to round the bill'

    throwIfAny(errors)
    return { hallmarkPerPiece, roundOff }
}

// Both may be empty
export function readBusinessForm(body = {}) {
    const name = text(body.name)
    const gstin = text(body.gstin).toUpperCase()
    const errors = {}

    if (name.length > MAX_NAME) errors.name = `Use ${MAX_NAME} characters or fewer`
    if (gstin && !GSTIN_PATTERN.test(gstin)) errors.gstin = 'Enter a valid 15-character GSTIN'

    throwIfAny(errors)
    return { name, gstin }
}

// All or nothing: empty details take them off the invoices, but half of them would be no use to a customer
export function readBankForm(body = {}) {
    const { accountType } = body
    const accountHolder = text(body.accountHolder)
    const accountNumber = text(body.accountNumber).replace(/\s/g, '') // a copied number can have spaces in it
    const ifsc = text(body.ifsc).toUpperCase()
    const branch = text(body.branch)
    const errors = {}

    if (accountHolder || accountNumber || ifsc || branch) {
        if (!accountHolder) errors.accountHolder = 'Enter the account holder’s name'
        else if (accountHolder.length > MAX_NAME) errors.accountHolder = `Use ${MAX_NAME} characters or fewer`

        if (!ACCOUNT_NUMBER_PATTERN.test(accountNumber)) {
            errors.accountNumber = 'Enter a 9 to 18 digit account number'
        }
        if (!IFSC_PATTERN.test(ifsc)) errors.ifsc = 'Enter a valid 11-character IFSC'
        if (branch.length > MAX_NAME) errors.branch = `Use ${MAX_NAME} characters or fewer`
    }
    if (!ACCOUNT_TYPES.includes(accountType)) errors.accountType = 'Choose an account type'

    throwIfAny(errors)
    return { accountHolder, accountNumber, ifsc, branch, accountType }
}

function checkRupees(field, value, errors) {
    if (!isAmount(value)) errors[field] = 'Enter a number of 0 or more'
    else if (hasMoreDecimals(value, 0)) errors[field] = 'Enter a whole amount, without decimals'
}

function checkPercent(field, value, errors) {
    if (!isAmount(value)) errors[field] = 'Enter a number of 0 or more'
    else if (value > 100) errors[field] = 'Can’t be more than 100%'
}
