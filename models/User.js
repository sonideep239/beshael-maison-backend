import mongoose from 'mongoose'

const userSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        email: { type: String, required: true, unique: true, lowercase: true, trim: true },
        mobile: { type: String, required: true }, // 10 digits, without +91
        passwordHash: { type: String, required: true, select: false },
        passwordChangedAt: Date, // empty until the first password reset
        role: { type: String, enum: ['user', 'admin'], default: 'user' },
    },
    { timestamps: true },
)

// What the app is allowed to see
userSchema.methods.toPublic = function () {
    return {
        id: this.id,
        name: this.name,
        email: this.email,
        mobile: this.mobile,
        role: this.role,
    }
}

export default mongoose.model('User', userSchema)
