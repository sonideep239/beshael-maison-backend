import { Router } from 'express'
import mongoose from 'mongoose'

import { requireAdmin, requireAuth } from '../middleware/auth.js'
import JewelleryType from '../models/JewelleryType.js'
import HttpError from '../utils/HttpError.js'
import { readJewelleryTypeForm } from '../utils/validateMaster.js'

const DUPLICATE_KEY = 11000

const router = Router()

// Every route in this file is admin only
router.use(requireAuth, requireAdmin)

// Oldest first, so the starter list keeps its order
router.get('/', async (req, res) => {
    const jewelleryTypes = await JewelleryType.find().sort({ _id: 1 })
    res.json({ jewelleryTypes: jewelleryTypes.map(type => type.toPublic()) })
})

router.post('/', async (req, res) => {
    const form = readJewelleryTypeForm(req.body)

    let jewelleryType
    try {
        jewelleryType = await JewelleryType.create(form)
    } catch (err) {
        if (err.code === DUPLICATE_KEY) throw nameTaken(form.name)
        throw err
    }

    res.status(201).json({ jewelleryType: jewelleryType.toPublic() })
})

router.put('/:id', async (req, res) => {
    const id = readId(req)
    const form = readJewelleryTypeForm(req.body)

    let jewelleryType
    try {
        jewelleryType = await JewelleryType.findByIdAndUpdate(id, form, { returnDocument: 'after' })
    } catch (err) {
        if (err.code === DUPLICATE_KEY) throw nameTaken(form.name)
        throw err
    }
    if (!jewelleryType) throw notFound()

    res.json({ jewelleryType: jewelleryType.toPublic() })
})

router.delete('/:id', async (req, res) => {
    const jewelleryType = await JewelleryType.findByIdAndDelete(readId(req))
    if (!jewelleryType) throw notFound()

    res.json({ message: `${jewelleryType.name} deleted` })
})

// An id like "abc" can't belong to anything. Without this check MongoDB's error would become a 500.
function readId(req) {
    if (!mongoose.isValidObjectId(req.params.id)) throw notFound()
    return req.params.id
}

function notFound() {
    return new HttpError(404, 'Jewellery type not found')
}

function nameTaken(name) {
    const message = `${name} already exists`
    return new HttpError(409, message, { name: message })
}

export default router
