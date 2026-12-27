// =========================================
// 1. CONFIGURATION (Replace with your IDs)
// =========================================
export const CONFIG = {
    CLIENT_ID: '188980265763-3as5kkekuvsi6c6ds1rsm4hgjldj17en.apps.googleusercontent.com',
    SPREADSHEET_ID: '1tbggvK9aIwUbFoe8LwMcmxFudW3J9zAAC7rYLYu5nTk',
    SCOPES: 'https://www.googleapis.com/auth/spreadsheets.readonly',
    TABS: ['Shay', 'Zan', 'Guests', 'RotationList', 'Groups']
};

// =========================================
// 2. HELPER: Convert Raw Sheet Rows to Objects
// =========================================
function rowsToObjects(rows) {
    // If tab is empty or only has a header row, return an empty list
    if (!rows || rows.length < 2) return [];

    const headers = rows[0]; // Row 1: Column names (CharacterName, Server, etc.)
    const dataRows = rows.slice(1); // Row 2+: Actual character/group data

    return dataRows.map((row) => {
        const item = {};
        headers.forEach((header, index) => {
            // Use empty string '' if a cell at the end of a row is blank
            item[header.trim()] = row[index] ? row[index].trim() : '';
        });
        return item;
    });
}

// =========================================
// 3. MAIN FETCH: Load All 5 Tabs in One Call
// =========================================
export async function loadAllSheetData(accessToken) {
    // Build query string: ?ranges=Shay&ranges=Zan&ranges=Guests...
    const rangesQuery = CONFIG.TABS
        .map((tab) => `ranges=${encodeURIComponent(tab)}`)
        .join('&');

    const url = `https://sheets.googleapis.com/v4/spreadsheets/${CONFIG.SPREADSHEET_ID}/values:batchGet?${rangesQuery}`;

    const response = await fetch(url, {
        headers: {
            Authorization: `Bearer ${accessToken}`
        }
    });

    if (!response.ok) {
        throw new Error(`Google Sheets API error (${response.status}): Make sure you have access to this sheet.`);
    }

    const data = await response.json();

    // Map each returned range back to its tab name
    const result = {};
    data.valueRanges.forEach((rangeObj, index) => {
        const tabName = CONFIG.TABS[index];
        result[tabName] = rowsToObjects(rangeObj.values);
    });

    return result;
}