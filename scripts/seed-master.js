// Adds the starter jewellery types and variables to a new database: npm run seed-master
// Safe to run twice: only missing names are added. A deleted or renamed one comes back, though.
import mongoose from 'mongoose'

import JewelleryType from '../models/JewelleryType.js'
import Variable from '../models/Variable.js'

const JEWELLERY_TYPES = [
    { name: 'Necklace' },
    { name: 'Ring' },
    { name: 'Earrings' },
    { name: 'Bracelet' },
    { name: 'Bangle' },
    { name: 'Pendant' },
    { name: 'Chain' },
    { name: 'Brooch' },
    { name: 'Mangalsutra' },
    { name: 'Nose Pin' },
    { name: 'Anklet' },
]

const VARIABLES = [
    { name: 'Diamond', examples: ['Natural Diamond', 'Lab-Grown Diamond'] },
    { name: 'Gemstone', examples: ['Ruby', 'Emerald', 'Sapphire', 'Amethyst'] },
    { name: 'Polki', examples: ['Uncut Natural Diamond'] },
    { name: 'Pearl', examples: ['Natural Pearl', 'Cultured Pearl'] },
    { name: 'Cubic Zirconia (CZ)', examples: ['American Diamond (AD)'] },
    { name: 'Moissanite', examples: ['White Moissanite', 'Coloured Moissanite'] },
    { name: 'Kundan', examples: ['Traditional Glass Stones'] },
    { name: 'Crystal', examples: ['Swarovski Crystal', 'Quartz Crystal'] },
    { name: 'Synthetic Stone', examples: ['Synthetic Ruby', 'Synthetic Emerald'] },
    { name: 'Glass Stone', examples: ['Coloured Glass', 'Glass Cabochon'] },
    { name: 'Beads', examples: ['Glass Beads', 'Gemstone Beads', 'Gold Beads'] },
    { name: 'Coral', examples: ['Red Coral', 'White Coral'] },
    { name: 'Enamel', examples: ['Meenakari', 'Colour Enamel'] },
    { name: 'Navratna', examples: ['Combination of Nine Gemstones'] },
    { name: 'Shell', examples: ['Mother of Pearl', 'Natural Shell'] },
    { name: 'Lac', examples: ['Traditional Jewellery Filling'] },
    { name: 'Resin', examples: ['Decorative Resin'] },
    { name: 'Ceramic', examples: ['Decorative Ceramic'] },
    { name: 'Wood', examples: ['Decorative Wooden Elements'] },
    { name: 'Thread', examples: ['Silk Thread', 'Cotton Thread', 'Black Thread'] },
    { name: 'Other', examples: ['Miscellaneous Decorative Materials'] },
]

async function addMissing(Model, items) {
    await Model.init() // wait for the unique index

    const saved = await Model.find()
    const names = new Set(saved.map(item => item.name.toLowerCase()))
    const missing = items.filter(item => !names.has(item.name.toLowerCase()))

    await Model.insertMany(missing)
    return missing.length
}

await mongoose.connect(process.env.MONGO_URL)
const typesAdded = await addMissing(JewelleryType, JEWELLERY_TYPES)
const variablesAdded = await addMissing(Variable, VARIABLES)
await mongoose.disconnect()

console.log(`Added ${typesAdded} jewellery types and ${variablesAdded} variables.`)
