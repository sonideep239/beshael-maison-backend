import mongoose from 'mongoose'

// A material or stone used in pieces, with examples of it
const variableSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        examples: { type: [String], default: [] },
    },
    { timestamps: true },
)

// strength 2 ignores capital letters, so "diamond" and "Diamond" are the same name
variableSchema.index({ name: 1 }, { unique: true, collation: { locale: 'en', strength: 2 } })

// What the app is allowed to see
variableSchema.methods.toPublic = function () {
    return { id: this.id, name: this.name, examples: this.examples }
}

export default mongoose.model('Variable', variableSchema)
