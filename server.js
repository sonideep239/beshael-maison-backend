import express from 'express'
import mongoose from 'mongoose'

import { handleError, notFound } from './middleware/errors.js'
import Session from './models/Session.js'
import User from './models/User.js'
import authRoutes from './routes/auth.js'

if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is missing from .env')

const app = express()
app.use(express.json())

app.get('/health', (req, res) => {
    res.json({ message: 'Beshael API is working' })
})

app.use('/api/auth', authRoutes)

app.use(notFound)
app.use(handleError)

await mongoose.connect(process.env.MONGO_URL)
console.log('MongoDB connected')

// Wait for the unique indexes, so two accounts can never share an email
await Promise.all([User.init(), Session.init()])

app.listen(process.env.PORT, err => {
    if (err) throw err
    console.log(`API running on http://localhost:${process.env.PORT}`)
})
