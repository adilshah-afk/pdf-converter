import fs from "fs";
import { PDFDocument } from "pdf-lib";

export const mergePDFService = async (filePaths) => {
  const mergedPdf = await PDFDocument.create();

  for (const path of filePaths) {
    const pdfBytes = fs.readFileSync(path);
    const pdf = await PDFDocument.load(pdfBytes);
    const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
    copiedPages.forEach((page) => mergedPdf.addPage(page));
  }

  const mergedPdfBytes = await mergedPdf.save();
  return Buffer.from(mergedPdfBytes);
};
