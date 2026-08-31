const { getReportData } = require("./report-data");

const reportData = getReportData();

console.log(JSON.stringify(reportData, null, 2));