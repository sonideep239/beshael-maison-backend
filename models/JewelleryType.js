import mongoose from 'mongoose'

const jewelleryTypeSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
    },
    { timestamps: true },
)

// strength 2 ignores capital letters, so "ring" and "Ring" are the same name
jewelleryTypeSchema.index({ name: 1 }, { unique: true, collation: { locale: 'en', strength: 2 } })

// What the app is allowed to see
jewelleryTypeSchema.methods.toPublic = function () {
    return { id: this.id, name: this.name }
}

export default mongoose.model('JewelleryType', jewelleryTypeSchema)
