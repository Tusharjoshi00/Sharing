require('dotenv').config();
const mongoose = require('mongoose');
const XLSX = require('xlsx');
const path = require('path');
const bcrypt = require('bcrypt');
const School = require('./models/School');

// MongoDB connection
const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✓ MongoDB connected successfully');
    } catch (error) {
        console.error('✗ MongoDB connection error:', error);
        process.exit(1);
    }
};

// Generate unique username
const generateUsername = (schoolName) => {
    const cleaned = schoolName.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
    const timestamp = Date.now().toString().slice(-4);
    return `${cleaned.slice(0, 10)}${timestamp}`;
};

// Import schools from Excel
const importSchools = async () => {
    try {
        // Read Excel file
        const excelFilePath = path.join(__dirname, '..', 'Data_schools_mittsure_2025-2026.xls');
        console.log('Reading Excel file:', excelFilePath);

        const workbook = XLSX.readFile(excelFilePath);
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const data = XLSX.utils.sheet_to_json(worksheet);

        console.log(`Found ${data.length} schools in Excel file`);
        console.log('='.repeat(80));

        let successCount = 0;
        let skipCount = 0;
        let errorCount = 0;

        for (let i = 0; i < data.length; i++) {
            const row = data[i];

            try {
                // Extract data from Excel row
                const schoolName = row['School name']?.trim();
                const state = row['State']?.trim();
                const district = row['District']?.trim();
                const address = row['Address']?.trim();
                const contactNo = row['Contact number']?.toString().trim();
                const board = row['Board']?.trim();
                const salesExecutiveName = row['Sales executive name']?.trim() || 'Admin';

                // Skip if essential fields are missing
                if (!schoolName || !state || !district || !contactNo) {
                    console.log(`⚠ Row ${i + 1}: Skipping - Missing essential fields`);
                    skipCount++;
                    continue;
                }

                // Check if school already exists (by school name and contact number)
                const existingSchool = await School.findOne({
                    schoolName: schoolName,
                    contactNo: contactNo
                });

                if (existingSchool) {
                    console.log(`⚠ Row ${i + 1}: School "${schoolName}" already exists - Skipping`);
                    skipCount++;
                    continue;
                }

                // Generate username and password
                const username = generateUsername(schoolName);
                const defaultPassword = 'School@123';
                const hashedPassword = await bcrypt.hash(defaultPassword, 10);

                // Calculate session end date (31st March 2026)
                const sessionEndDate = new Date('2026-03-31');

                // Create school object
                const schoolData = {
                    salesExecutive: salesExecutiveName,
                    schoolName: schoolName,
                    state: state,
                    district: district,
                    address: address || 'Not Provided',
                    email: `${username}@school.edu`,  // Generate placeholder email
                    contactNo: contactNo,
                    contactPerson: 'Principal',  // Default value
                    selectBoard: board || 'CBSE',
                    grade: 'Class 1-12',  // Default value
                    strength: '100-500',  // Default value
                    distributor: 'Direct Supply',
                    consentFile: 'bulk_import_consent.pdf',  // Placeholder
                    loginFile: 'bulk_import_login.pdf',  // Placeholder
                    status: 'Approved',  // Approved for bulk import
                    requestType: 'New',
                    username: username,
                    password: hashedPassword,
                    passwordResetRequired: true,
                    session: '2025-2026',
                    sessionEndDate: sessionEndDate,
                    erpStatus: 'Active',
                    tpg: false,
                    talentBox: false
                };

                // Create and save school
                const school = new School(schoolData);
                await school.save();

                successCount++;
                console.log(`✓ Row ${i + 1}: Imported "${schoolName}" (Username: ${username})`);

            } catch (error) {
                errorCount++;
                console.error(`✗ Row ${i + 1}: Error - ${error.message}`);
            }
        }

        console.log('='.repeat(80));
        console.log('IMPORT SUMMARY:');
        console.log(`✓ Successfully imported: ${successCount} schools`);
        console.log(`⚠ Skipped: ${skipCount} schools`);
        console.log(`✗ Errors: ${errorCount} schools`);
        console.log(`📊 Total processed: ${data.length} rows`);
        console.log('='.repeat(80));
        console.log('Default password for all schools: School@123');
        console.log('='.repeat(80));

    } catch (error) {
        console.error('Fatal error during import:', error);
    } finally {
        await mongoose.connection.close();
        console.log('MongoDB connection closed');
    }
};

// Run the import
connectDB().then(() => {
    importSchools();
});
