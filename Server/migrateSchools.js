const mongoose = require('mongoose');
const School = require('./models/School');

async function migrateSchools() {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/mittsure-erp');

    const schools = await School.find({ schoolId: { $exists: false } });

    for (const school of schools) {
      school.schoolId = new mongoose.Types.ObjectId().toString();
      // For existing schools, assume password is set, so not reset required
      if (school.status === 'Approved' && school.password) {
        school.passwordResetRequired = false;
      } else {
        school.passwordResetRequired = true;
      }

      await school.save();
      console.log(`Migrated school: ${school.schoolName} with schoolId: ${school.schoolId}`);
    }

    console.log('Migration completed');
  } catch (error) {
    console.error('Migration error:', error);
  } finally {
    mongoose.disconnect();
  }
}

migrateSchools();
