const fs = require('fs');
const XLSX = require('xlsx');

try {
    const raw = fs.readFileSync('./Pasta2.xlsx');
    const workbook = XLSX.read(raw, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    
    // Test both raw: true and raw: false
    const jsonRawTrue = XLSX.utils.sheet_to_json(sheet, { raw: true });
    const jsonRawFalse = XLSX.utils.sheet_to_json(sheet, { raw: false });
    
    console.log("--- RAW TRUE (First 3 rows) ---");
    console.log(jsonRawTrue.slice(0, 3));
    
    console.log("\n--- RAW FALSE (First 3 rows) ---");
    console.log(jsonRawFalse.slice(0, 3));
    
} catch (e) {
    console.error("Error:", e);
}
