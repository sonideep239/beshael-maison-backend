// Turns an existing account into an admin: npm run make-admin -- someone@example.com
import mongoose from 'mongoose'

import User from '../models/User.js'

const email = process.argv[2]?.trim().toLowerCase()

if (!email) {
    console.error('Add the account email: npm run make-admin -- someone@example.com')
    process.exit(1)
}

await mongoose.connect(process.env.MONGO_URL)
const user = await User.findOneAndUpdate({ email }, { role: 'admin' }, { returnDocument: 'after' })
await mongoose.disconnect()

if (!user) {
    console.error(`No account uses ${email}. Create the account first, then run this again.`)
    process.exit(1)
}
console.log(`${user.name} (${user.email}) is now an admin.`)
