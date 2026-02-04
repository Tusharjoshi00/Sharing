const mongoose = require('mongoose');
require('dotenv').config();
console.log('Script started...');
const fixIndexes = async () => {
    console.log('fixIndexes function called...');
    try {
        const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/MAINERP';
        console.log('Connecting to database...');
        await mongoose.connect(mongoURI);
        console.log('Connected to MongoDB');

        const db = mongoose.connection.db;
        const collection = db.collection('classes');

        console.log('Listing current indexes for "classes" collection...');
        const indexes = await collection.indexes();
        console.log(indexes);

        const hasLegacyIndex = indexes.some(idx => idx.name === 'baseName_1');

        if (hasLegacyIndex) {
            console.log('Dropping legacy index "baseName_1"...');
            await collection.dropIndex('baseName_1');
            console.log('Legacy index dropped successfully.');
        } else {
            console.log('Legacy index "baseName_1" not found.');
        }

        process.exit(0);
    } catch (err) {
        console.error('Error fixing indexes:', err);
        process.exit(1);
    }
};

fixIndexes();
