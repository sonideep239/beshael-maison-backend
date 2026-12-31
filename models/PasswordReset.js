import mongoose from 'mongoose'

// The reset link of one user. Only a hash of its token is stored, so a leaked database can't be used to reset a password.
const passwordResetSchema = new mongoose.Schema(
    {
        // Unique, so a new link always replaces the old one
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
        tokenHash: { type: String, required: true, unique: true },
        expiresAt: { type: Date, required: true },
    },
    { timestamps: true },
)

// MongoDB deletes the link by itself once expiresAt has passed
passwordResetSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })

export default mongoose.model('PasswordReset', passwordResetSchema)
