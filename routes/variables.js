import { Router } from 'express'
import mongoose from 'mongoose'

import { requireAdmin, requireAuth } from '../middleware/auth.js'
import Variable from '../models/Variable.js'
import HttpError from '../utils/HttpError.js'
import { readVariableForm } from '../utils/validateMaster.js'

const DUPLICATE_KEY = 11000

const router = Router()

// Every route in this file is admin only
router.use(requireAuth, requireAdmin)

// Oldest first, so the starter list keeps its order
router.get('/', async (req, res) => {
    const variables = await Variable.find().sort({ _id: 1 })
    res.json({ variables: variables.map(variable => variable.toPublic()) })
})

router.post('/', async (req, res) => {
    const form = readVariableForm(req.body)

    let variable
    try {
        variable = await Variable.create(form)
    } catch (err) {
        if (err.code === DUPLICATE_KEY) throw nameTaken(form.name)
        throw err
    }

    res.status(201).json({ variable: variable.toPublic() })
})

router.put('/:id', async (req, res) => {
    const id = readId(req)
    const form = readVariableForm(req.body)

    let variable
    try {
        variable = await Variable.findByIdAndUpdate(id, form, { returnDocument: 'after' })
    } catch (err) {
        if (err.code === DUPLICATE_KEY) throw nameTaken(form.name)
        throw err
    }
    if (!variable) throw notFound()

    res.json({ variable: variable.toPublic() })
})

router.delete('/:id', async (req, res) => {
    const variable = await Variable.findByIdAndDelete(readId(req))
    if (!variable) throw notFound()

    res.json({ message: `${variable.name} deleted` })
})

// An id like "abc" can't belong to anything. Without this check MongoDB's error would become a 500.
function readId(req) {
    if (!mongoose.isValidObjectId(req.params.id)) throw notFound()
    return req.params.id
}

function notFound() {
    return new HttpError(404, 'Variable not found')
}

function nameTaken(name) {
    const message = `${name} already exists`
    return new HttpError(409, message, { name: message })
}

export default router
