const XLSX = require('xlsx');
const path = require('path');

// Path to the Excel file
const excelFilePath = path.join(__dirname, '..', 'Data_schools_mittsure_2025-2026.xls');

console.log('Reading Excel file:', excelFilePath);
console.log('='.repeat(80));

try {
    // Read the Excel file
    const workbook = XLSX.readFile(excelFilePath);

    // Get the first sheet name
    const sheetName = workbook.SheetNames[0];
    console.log('Sheet Name:', sheetName);
    console.log('='.repeat(80));

    // Get the worksheet
    const worksheet = workbook.Sheets[sheetName];

    // Convert to JSON
    const data = XLSX.utils.sheet_to_json(worksheet);

    console.log('Total Rows:', data.length);
    console.log('='.repeat(80));

    if (data.length > 0) {
        // Display column names
        console.log('Column Names:');
        console.log(Object.keys(data[0]));
        console.log('='.repeat(80));

        // Display first 3 rows as samples
        console.log('Sample Data (first 3 rows):');
        console.log(JSON.stringify(data.slice(0, 3), null, 2));
    } else {
        console.log('No data found in the Excel file');
    }

} catch (error) {
    console.error('Error reading Excel file:', error.message);
    process.exit(1);
}
