const mongoose = require('mongoose');
require('dotenv').config();

async function removeIndex() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    const db = mongoose.connection.db;
    const collection = db.collection('semesters');

    // Check current indexes
    const indexes = await collection.indexes();
    console.log('Current indexes:');
    indexes.forEach(idx => console.log(`- ${idx.name}: ${JSON.stringify(idx.key)} unique: ${idx.unique}`));

    // Drop the specific index
    await collection.dropIndex('schoolId_1_term_1');
    console.log('✅ Index schoolId_1_term_1 dropped successfully');

    // Verify
    const newIndexes = await collection.indexes();
    console.log('Indexes after removal:');
    newIndexes.forEach(idx => console.log(`- ${idx.name}: ${JSON.stringify(idx.key)} unique: ${idx.unique}`));

  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await mongoose.disconnect();
  }
}

removeIndex();
