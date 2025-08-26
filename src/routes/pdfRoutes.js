import express from "express";
import upload from "../middlewares/uploadMiddleware.js";
import {
  mergePDFs,
  splitPDF,
  compressPDF,
  convertPdfToWord,
  convertPdfToExcel,
  convertPdfToPowerPoint,
  convertOfficeToPdf,
  convertPdfToJpg,
  convertJpgToPdf,
  convertPdfToOcr,
  rotatePdf,
  HtmlToPdf,
  protectPdf,
  unprotectPdf,
  watermarkPdf,
  pdfa,
  repairPdf,
  addNumbersPdf,
  signaturePdf,
  stripe,
} from "../controllers/pdfController.js";

const router = express.Router();

// POST /api/pdf/merge
router.post("/merge", upload.array("pdfs"), mergePDFs);
router.post("/split", upload.single("pdf"), splitPDF);
router.post("/compress", upload.single("pdf"), compressPDF);
router.post("/pdf-to-word", upload.single("pdf"), convertPdfToWord);
router.post("/pdf-to-excel", upload.single("pdf"), convertPdfToExcel);
router.post("/pdf-to-ppt", upload.single("pdf"), convertPdfToPowerPoint);
router.post("/word-to-pdf", upload.single("file"), convertOfficeToPdf);
router.post("/excel-to-pdf", upload.single("excel"), convertOfficeToPdf);
router.post("/ppt-to-pdf", upload.single("ppt"), convertOfficeToPdf);
router.post("/pdf-to-jpg", upload.single("pdf"), convertPdfToJpg);
router.post("/jpg-to-pdf", upload.single("jpg"), convertJpgToPdf);
router.post("/pdf-to-ocr", upload.single("pdf"), convertPdfToOcr);
router.post("/rotate-pdf", upload.single("pdf"), rotatePdf);
router.post("/html-to-pdf", upload.single("html"), HtmlToPdf);
router.post("/protect-pdf", upload.single("pdf"), protectPdf);
router.post("/unprotect-pdf", upload.single("pdf"), unprotectPdf);
router.post("/watermark-pdf", upload.single("pdf"), watermarkPdf);
router.post("/pdf-to-pdfa", upload.single("pdf"), pdfa);
router.post("/repair-pdf", upload.single("pdf"), repairPdf);
router.post("/add-numbers-to-pdf", upload.single("pdf"), addNumbersPdf);
router.post(
  "/signature-pdf",
  upload.single([
    { name: "pdf", maxCount: 1 },
    { name: "signature", maxCount: 1 },
  ]),
  signaturePdf
);
router.post("/payment", stripe);

export default router;
