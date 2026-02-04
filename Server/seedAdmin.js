const mongoose = require('mongoose');
const User = require('./models/User');
const dotenv = require('dotenv');

dotenv.config();

const seedSuperAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/mainerp');
        console.log('Connected to MongoDB');

        const username = 'superadmin'; // 
        const password = 'admin123'; // 

        const existingAdmin = await User.findOne({ username, type: 'ADMIN' });
        if (existingAdmin) {
            console.log('SuperAdmin already exists');
            process.exit();
        }

        const admin = new User({
            username,
            password,
            type: 'ADMIN'
        });

        await admin.save();
        console.log('✅ SuperAdmin created successfully!');
        console.log('Username:', username);
        console.log('Password:', password);
        process.exit();
    } catch (error) {
        console.error('Error seeding admin:', error);
        process.exit(1);
    }
};

seedSuperAdmin();
