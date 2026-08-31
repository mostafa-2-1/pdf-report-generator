const { generatePdf } = require("./pdf");

generatePdf("reports/test.pdf")
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });