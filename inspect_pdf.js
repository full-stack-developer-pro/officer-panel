const { PDFDocument } = require("pdf-lib");
const fs = require("fs");

async function listFields() {
  try {
    const pdfBytes = fs.readFileSync("public/Employee Record Book.pdf");
    const pdfDoc = await PDFDocument.load(pdfBytes);
    const form = pdfDoc.getForm();
    const fields = form.getFields();
    fields.forEach((field) => {
      const type = field.constructor.name;
      const name = field.getName();

    });
  } catch (err) {
    console.error("Error:", err);
  }
}

listFields();
