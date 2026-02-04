const mongoose = require('mongoose');
require('dotenv').config(); // Load environment variables

// Define a simple Semester schema for testing
const testSemesterSchema = new mongoose.Schema({
  schoolId: { type: mongoose.Schema.Types.ObjectId, required: true },
  term: { type: String, required: true },
  weightage: { type: Number, required: true },
  classes: [{ type: String }],
  createdBy: { type: mongoose.Schema.Types.ObjectId, required: true }
}, { timestamps: true });

const TestSemester = mongoose.model('TestSemester', testSemesterSchema, 'semesters'); // Use existing collection

async function testIndexRemoval() {
  try {
    // Connect to DB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Check current indexes
    const indexes = await mongoose.connection.db.collection('semesters').indexes();
    console.log('Current indexes on semesters collection:');
    indexes.forEach(index => {
      console.log(`- ${index.name}: ${JSON.stringify(index.key)} (unique: ${index.unique || false})`);
    });

    // Check if the unique index exists
    const uniqueIndex = indexes.find(idx => idx.name === 'schoolId_1_term_1' && idx.unique);
    if (uniqueIndex) {
      console.log('❌ Unique index still exists. Please remove it first.');
      return;
    } else {
      console.log('✅ Unique index is gone.');
    }

    // Test inserting duplicate terms
    const schoolId = new mongoose.Types.ObjectId(); // Dummy school ID
    const userId = new mongoose.Types.ObjectId(); // Dummy user ID

    console.log('Testing insertion of duplicate terms...');

    // Insert first semester
    const sem1 = new TestSemester({
      schoolId,
      term: 'Term 1',
      weightage: 50,
      classes: ['Class A'],
      createdBy: userId
    });
    await sem1.save();
    console.log('✅ First semester inserted successfully.');

    // Insert second semester with same schoolId and term
    const sem2 = new TestSemester({
      schoolId,
      term: 'Term 1',
      weightage: 50,
      classes: ['Class B'],
      createdBy: userId
    });
    await sem2.save();
    console.log('✅ Second semester with duplicate term inserted successfully. Index removal confirmed!');

    // Clean up test data
    await TestSemester.deleteMany({ schoolId });
    console.log('🧹 Test data cleaned up.');

  } catch (error) {
    if (error.code === 11000) {
      console.log('❌ Duplicate key error still occurring. Index removal failed.');
    } else {
      console.error('Error during test:', error.message);
    }
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

testIndexRemoval();
