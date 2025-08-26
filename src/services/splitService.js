import fs from "fs";
import { PDFDocument } from "pdf-lib";

export const splitPDFService = async (filePath, range) => {
  // Parse page range like "2-4" → [2,3,4]
  let pagesToExtract = [];
  if (range.includes("-")) {
    const [start, end] = range.split("-").map(Number);
    for (let i = start; i <= end; i++) pagesToExtract.push(i);
  } else {
    pagesToExtract.push(Number(range));
  }

  const pdfBytes = fs.readFileSync(filePath);
  const originalPdf = await PDFDocument.load(pdfBytes);

  const newPdf = await PDFDocument.create();

  for (const pageNum of pagesToExtract) {
    const pageIndex = pageNum - 1; // pdf-lib is 0-based
    if (pageIndex >= 0 && pageIndex < originalPdf.getPageCount()) {
      const [copiedPage] = await newPdf.copyPages(originalPdf, [pageIndex]);
      newPdf.addPage(copiedPage);
    }
  }

  const newPdfBytes = await newPdf.save();
  return Buffer.from(newPdfBytes);
};
