const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const maskedUri = process.env.MONGODB_URI.replace(/\/\/(.*):(.*)@/, "//***:***@");
    console.log(`Connecting to MongoDB at ${maskedUri}...`);

    const options = {
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      maxPoolSize: 10,
      retryWrites: true,
      tls: true,
    };

    await mongoose.connect(process.env.MONGODB_URI, options);
    console.log('✅ MongoDB Connected successfully to database:', mongoose.connection.name);
  } catch (err) {
    console.error('MongoDB error:', err);
    process.exit(1);
  }
};

module.exports = connectDB;