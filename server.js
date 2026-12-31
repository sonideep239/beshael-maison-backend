import express from 'express'
import mongoose from 'mongoose'

import { handleError, notFound } from './middleware/errors.js'
import JewelleryType from './models/JewelleryType.js'
import PasswordReset from './models/PasswordReset.js'
import Session from './models/Session.js'
import User from './models/User.js'
import Variable from './models/Variable.js'
import authRoutes from './routes/auth.js'
import billingConfigRoutes from './routes/billingConfig.js'
import jewelleryTypeRoutes from './routes/jewelleryTypes.js'
import resetPasswordRoutes from './routes/resetPassword.js'
import variableRoutes from './routes/variables.js'
import { checkMail } from './utils/mailer.js'

if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is missing from .env')

const app = express()
app.use(express.json())

app.get('/health', (req, res) => {
    res.json({ message: 'Beshael API is working' })
})

app.use('/api/auth', authRoutes)
app.use('/api/jewellery-types', jewelleryTypeRoutes)
app.use('/api/variables', variableRoutes)
app.use('/api/billing-config', billingConfigRoutes)

// A page for the browser, not for the app
app.use('/reset-password', resetPasswordRoutes)

app.use(notFound)
app.use(handleError)

await mongoose.connect(process.env.MONGO_URL)
console.log('MongoDB connected')

// Wait for the unique indexes, so two accounts can never share an email, and two types or variables a name
await Promise.all([
    User.init(),
    Session.init(),
    PasswordReset.init(),
    JewelleryType.init(),
    Variable.init(),
])

app.listen(process.env.PORT, err => {
    if (err) throw err
    console.log(`API running on http://localhost:${process.env.PORT}`)
    checkMail()
})
