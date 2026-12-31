import { Router } from 'express'

import { requireAdmin, requireAuth } from '../middleware/auth.js'
import BillingConfig from '../models/BillingConfig.js'
import {
    readBankForm,
    readBusinessForm,
    readChargesForm,
    readGstForm,
    readLabourForm,
} from '../utils/validateBillingConfig.js'

const CONFIG_ID = 'billing'

const router = Router()

// Every route in this file is admin only
router.use(requireAuth, requireAdmin)

// Until an admin saves something there is no document, and the defaults from the model are sent
router.get('/', async (req, res) => {
    const config = (await BillingConfig.findById(CONFIG_ID)) ?? new BillingConfig()
    res.json({ billingConfig: config.toPublic() })
})

// One route for each section, because the app saves one section at a time
router.put('/labour', async (req, res) => {
    await saveSection(res, { labour: readLabourForm(req.body) })
})

router.put('/gst', async (req, res) => {
    await saveSection(res, { gst: readGstForm(req.body) })
})

router.put('/charges', async (req, res) => {
    await saveSection(res, { charges: readChargesForm(req.body) })
})

router.put('/business', async (req, res) => {
    await saveSection(res, { business: readBusinessForm(req.body) })
})

router.put('/bank', async (req, res) => {
    await saveSection(res, { bank: readBankForm(req.body) })
})

// Replaces one section and leaves the others alone. The first save creates the document with the defaults.
async function saveSection(res, section) {
    const config = await BillingConfig.findByIdAndUpdate(
        CONFIG_ID,
        { $set: section },
        { upsert: true, returnDocument: 'after' },
    )
    res.json({ billingConfig: config.toPublic() })
}

export default router
