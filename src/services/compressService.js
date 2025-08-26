import fs from "fs";
import { PDFDocument } from "pdf-lib";

export const compressPDFService = async (filePath) => {
  const pdfBytes = fs.readFileSync(filePath);

  // Load original PDF
  const originalPdf = await PDFDocument.load(pdfBytes);

  // Create a fresh PDF
  const newPdf = await PDFDocument.create();

  // Copy all pages
  const copiedPages = await newPdf.copyPages(
    originalPdf,
    originalPdf.getPageIndices()
  );
  copiedPages.forEach((page) => newPdf.addPage(page));

  // Save optimized PDF
  const compressedPdfBytes = await newPdf.save();

  const outputPath = filePath.replace(".pdf", "-compressed.pdf");
  fs.writeFileSync(outputPath, compressedPdfBytes);

  return outputPath;
};
