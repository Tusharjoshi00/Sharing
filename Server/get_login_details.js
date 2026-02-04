const mongoose = require('mongoose');
const School = require('./models/School');
require('dotenv').config();

const getCredentials = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/mittsure_erp'); // Fallback to local if env missing
        console.log("Connected to DB");

        const school = await School.findOne({ status: 'Approved' }).select('username plainPassword schoolName');

        if (school) {
            console.log("\n✅ FOUND APPROVED SCHOOL:");
            console.log("--------------------------------");
            console.log(`School Name: ${school.schoolName}`);
            console.log(`Username:    ${school.username}`);
            console.log(`Password:    ${school.plainPassword}`);
            console.log("--------------------------------");
            console.log("Use these details in your POST request body.");
        } else {
            console.log("\n❌ No approved schools found.");
            console.log("Please create a school request (/api/schools/new) and approve it (/api/schools/approve/:id).");
        }

        process.exit();
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

getCredentials();
