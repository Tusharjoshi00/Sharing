require('dotenv').config();
const connectDB = require('./config/db');
const SalesExecutive = require('./models/SalesExecutive');

const hashPassword = async () => {
  await connectDB();

  const executiveId = '696b556e3100fd7bbe60337d'; // The ID from DB
  const plainPassword = 'Ms@16579'; // The plain password

  try {
    const executive = await SalesExecutive.findById(executiveId);
    if (!executive) {
      console.log('Executive not found');
      return;
    }

    // Set the password to plain, then save to trigger hashing
    executive.password = plainPassword;
    await executive.save();

    console.log('Password hashed successfully');
  } catch (error) {
    console.error('Error:', error);
  } finally {
    process.exit();
  }
};

hashPassword();
