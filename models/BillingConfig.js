import mongoose from 'mongoose'

// The one set of billing settings the whole shop shares. The defaults count until an admin saves something.
const billingConfigSchema = new mongoose.Schema(
    {
        // Always the same id, so a second document is impossible
        _id: { type: String, default: 'billing' },
        labour: {
            mode: { type: String, enum: ['perGram', 'percent', 'perPiece'], default: 'perGram' },
            // Every labour type keeps its own amount, also the two that are not in use
            amounts: {
                perGram: { type: Number, default: 1500 }, // ₹ per gram
                percent: { type: Number, default: 20 }, // % of the gold value
                perPiece: { type: Number, default: 250 }, // ₹ per piece
            },
        },
        gst: {
            ratePercent: { type: Number, default: 3 }, // CGST and SGST are each half of this
            hsnCode: { type: String, default: '7113' },
        },
        charges: {
            hallmarkPerPiece: { type: Number, default: 45 }, // ₹ per piece
            roundOff: { type: String, enum: ['none', 'one', 'ten'], default: 'one' },
        },
        // Both may be empty. The GSTIN is printed on invoices, so it starts empty and never with a made-up one.
        business: {
            name: { type: String, default: '' },
            gstin: { type: String, default: '' },
        },
        // The account customers pay into, printed on invoices. Empty details are left off the invoice.
        bank: {
            accountHolder: { type: String, default: '' },
            accountNumber: { type: String, default: '' }, // text, because it can start with 0 and be too long for a number
            ifsc: { type: String, default: '' },
            branch: { type: String, default: '' },
            accountType: { type: String, enum: ['current', 'savings'], default: 'current' },
        },
    },
    { timestamps: true },
)

// What the app is allowed to see
billingConfigSchema.methods.toPublic = function () {
    const { labour, gst, charges, business, bank } = this.toObject()
    return { labour, gst, charges, business, bank }
}

export default mongoose.model('BillingConfig', billingConfigSchema)
