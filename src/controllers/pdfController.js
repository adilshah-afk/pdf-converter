import fs from "fs";
import path from "path";
import ConvertAPI from "convertapi";
import Stripe from "stripe";
import { mergePDFService } from "../services/mergeService.js";
import { PdfDocument } from "@ironsoftware/ironpdf";
import { splitPDFService } from "../services/splitService.js";
import { cleanupFiles } from "../utils/fileUtils.js";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

let mergePDFsCallCount = 0;
let limitedCount = 2;

export const mergePDFs = async (req, res) => {
  let mergePDFsCallCount = 0;
  let limitedCount = 2;

  if (mergePDFsCallCount >= limitedCount) {
    return res
      .status(429)
      .json({ error: "Merge PDF limit reached. Try again later." });
  }
  mergePDFsCallCount++;

  try {
    const filePaths = req.files.map((f) => f.path);
    let mergePDFsCallCount = 0;
    let limitedCount = 2;

    if (mergePDFsCallCount >= limitedCount) {
      return res
        .status(429)
        .json({ error: "Merge PDF limit reached. Try again later." });
    }
    mergePDFsCallCount++;

    const mergedBuffer = await mergePDFService(filePaths);

    // Delete uploaded files after merging
    cleanupFiles(filePaths);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", "attachment; filename=merged.pdf");
    res.send(mergedBuffer);
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ error: "Failed to merge PDFs", details: err.message });
  }
};

// New split controller
export const splitPDF = async (req, res) => {
  try {
    const filePath = req.file.path;
    const { range } = req.body; // e.g., "1-3"

    const splitBuffer = await splitPDFService(filePath, range);

    cleanupFiles([filePath]); // delete uploaded PDF

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", "attachment; filename=split.pdf");
    res.send(splitBuffer);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to split PDF" });
  }
};

// New compress controller

export const compressPDF = async (req, res) => {
  const convertapi = new ConvertAPI("Zy9MZLFiq4RN2DsifaEJO7K0WGcXOIlG");
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    // Full path of uploaded PDF
    const inputPath = path.resolve(req.file.path);

    // Convert API call → compress PDF
    const result = await convertapi.convert("compress", { File: inputPath });

    // Get URL of compressed PDF
    const compressedUrl = result.file.url;
    console.log("Compressed file URL:", compressedUrl);
    // Save compressed PDF to the same location
    return res.json({ downloadUrl: compressedUrl });
  } catch (error) {
    console.error("Error in compressing the file:", error);
    res.status(500).json({ error: "Failed to compress PDF" });
  }
};

// New PDF to Word conversion controller
export const convertPdfToWord = async (req, res) => {
  const convertapi = new ConvertAPI("Zy9MZLFiq4RN2DsifaEJO7K0WGcXOIlG");
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    // Full path of uploaded PDF
    const inputPath = path.resolve(req.file.path);

    // Convert PDF → DOCX using ConvertAPI
    const result = await convertapi.convert("docx", { File: inputPath });

    // Get hosted URL of converted DOCX file
    const convertedUrl = result.file.url;
    console.log("Converted Word file URL:", convertedUrl);

    // Send URL back to frontend instead of saving locally
    return res.json({ downloadUrl: convertedUrl });
  } catch (error) {
    console.error("Error in convertPdfToWord controller:", error);
    res.status(500).json({ error: "Failed to convert PDF to Word" });
  }
};

// PDF to Excel conversion controller
export const convertPdfToExcel = async (req, res) => {
  const convertapi = new ConvertAPI("Zy9MZLFiq4RN2DsifaEJO7K0WGcXOIlG");
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    // Full path of uploaded PDF
    const inputPath = path.resolve(req.file.path);

    // Convert PDF → XLSX using ConvertAPI
    const result = await convertapi.convert("xlsx", { File: inputPath });

    // Get hosted URL of converted Excel file
    const convertedUrl = result.file.url;
    console.log("Converted Excel file URL:", convertedUrl);

    //  Send URL back to frontend
    return res.json({ downloadUrl: convertedUrl });
  } catch (error) {
    console.error("Error in convertPdfToExcel controller:", error);
    res.status(500).json({ error: "Failed to convert PDF to Excel" });
  }
};

// PDF to PowerPoint conversion controller
export const convertPdfToPowerPoint = async (req, res) => {
  const convertapi = new ConvertAPI("Zy9MZLFiq4RN2DsifaEJO7K0WGcXOIlG");
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    // Full path of uploaded PDF
    const inputPath = path.resolve(req.file.path);

    // Convert PDF → PPTX using ConvertAPI
    const result = await convertapi.convert("pptx", { File: inputPath });

    // Get hosted URL of converted PowerPoint file
    const convertedUrl = result.file.url;
    console.log("Converted PowerPoint file URL:", convertedUrl);

    //  Send URL back to frontend
    return res.json({ downloadUrl: convertedUrl });
  } catch (error) {
    console.error("Error in convertPdfToPowerPoint controller:", error);
    res.status(500).json({ error: "Failed to convert PDF to PowerPoint" });
  }
};

// Word to PDF conversion controller
export const convertOfficeToPdf = async (req, res) => {
  const convertapi = new ConvertAPI("Zy9MZLFiq4RN2DsifaEJO7K0WGcXOIlG");
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    // Full path of uploaded Word/Excel/PPT file
    const inputPath = path.resolve(req.file.path);

    // Convert Office file → PDF
    const result = await convertapi.convert("pdf", { File: inputPath });

    // Get the FIRST converted file from the array
    const convertedUrl = result.files[0].url;
    console.log("Converted PDF URL:", convertedUrl);

    // Send URL back to frontend
    return res.json({ downloadUrl: convertedUrl });
  } catch (error) {
    console.error(" Error in convertOfficeToPdf controller:", error);
    res.status(500).json({
      error: "Failed to convert Office file to PDF",
      details: err.message,
    });
  }
};

// New PDF to JPG conversion controller
export const convertPdfToJpg = async (req, res) => {
  const convertapi = new ConvertAPI("Zy9MZLFiq4RN2DsifaEJO7K0WGcXOIlG");
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    // Full path of uploaded PDF
    const inputPath = path.resolve(req.file.path);

    // Convert PDF → JPG using ConvertAPI
    const result = await convertapi.convert("jpg", { File: inputPath });

    // Get hosted URL of converted JPG file
    const convertedUrl = result.file.url;
    console.log("Converted JPG URL:", convertedUrl);

    // Send URL back to frontend
    return res.json({ downloadUrl: convertedUrl });
  } catch (error) {
    console.error("Error in convertPdfToJpg controller:", error);
    res.status(500).json({ error: "Failed to convert PDF to JPG" });
  }
};

// New JPG to PDF conversion controller
export const convertJpgToPdf = async (req, res) => {
  const convertapi = new ConvertAPI("Zy9MZLFiq4RN2DsifaEJO7K0WGcXOIlG");
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    // Full path of uploaded JPG image
    const inputPath = path.resolve(req.file.path);

    // Convert JPG → PDF using ConvertAPI
    const result = await convertapi.convert("pdf", { File: inputPath });

    // Get hosted URL of converted PDF
    const convertedUrl = result.file.url;
    console.log("Converted PDF URL:", convertedUrl);

    //  Send URL back to frontend
    return res.json({ downloadUrl: convertedUrl });
  } catch (error) {
    console.error("Error in convertJpgToPdf controller:", error);
    res.status(500).json({ error: "Failed to convert JPG to PDF" });
  }
};

// New pdf to ocr conversion controller
export const convertPdfToOcr = async (req, res) => {
  const convertapi = new ConvertAPI("Zy9MZLFiq4RN2DsifaEJO7K0WGcXOIlG");
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    // Full path of uploaded PDF
    const inputPath = path.resolve(req.file.path);

    // Convert PDF → OCR-enabled PDF
    const result = await convertapi.convert("ocr", {
      File: inputPath,
      Ocr: true,
    });

    // Get hosted URL of OCR-processed PDF
    const convertedUrl = result.file.url;
    console.log("Converted OCR PDF URL:", convertedUrl);

    // Send URL back to frontend
    return res.json({ downloadUrl: convertedUrl });
  } catch (error) {
    console.error("Error in convertPdfToOcr controller:", error);
    res.status(500).json({ error: "Failed to OCR the PDF" });
  }
};

export const rotatePdf = async (req, res) => {
  const convertapi = new ConvertAPI("Zy9MZLFiq4RN2DsifaEJO7K0WGcXOIlG");
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    // Full path of uploaded PDF
    const inputPath = path.resolve(req.file.path);
    console.log("Input PDF path:", inputPath);

    // Rotate PDF using ConvertAPI
    const result = await convertapi.convert("rotate", {
      File: inputPath,
    });

    // Get hosted URL of OCR-processed PDF
    const convertedUrl = result.file.url;
    console.log("Rotated PDF URL:", convertedUrl);

    // Send URL back to frontend
    return res.json({ downloadUrl: convertedUrl });
  } catch (error) {
    console.error("Error in Rotate pdf controller:", error);
    res.status(500).json({ error: "Failed to Rotate the PDF" });
  }
};

export const HtmlToPdf = async (req, res) => {
  const convertapi = new ConvertAPI("Zy9MZLFiq4RN2DsifaEJO7K0WGcXOIlG");
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    // Full path of uploaded HTML file
    const inputPath = path.resolve(req.file.path);

    // Convert HTML → PDF using ConvertAPI
    const result = await convertapi.convert("pdf", { File: inputPath });

    // Get hosted URL of converted PDF
    const convertedUrl = result.file.url;
    console.log("Converted PDF URL:", convertedUrl);

    // Send URL back to frontend
    return res.json({ downloadUrl: convertedUrl });
  } catch (error) {
    console.error("Error in HtmlToPdf controller:", error);
    res.status(500).json({ error: "Failed to convert HTML to PDF" });
  }
};

export const protectPdf = async (req, res) => {
  const convertapi = new ConvertAPI("Zy9MZLFiq4RN2DsifaEJO7K0WGcXOIlG");
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    // Full path of uploaded PDF
    const inputPath = path.resolve(req.file.path);
    const password = req.body.password; // Use a default password if not provided

    // Convert PDF → Protected PDF using ConvertAPI
    const result = await convertapi.convert("protect", {
      File: inputPath,
      UserPassword: password,
    });

    // Get hosted URL of protected PDF
    const protectedUrl = result.file.url;
    console.log("Protected PDF URL:", protectedUrl);

    // Send URL back to frontend
    return res.json({ downloadUrl: protectedUrl });
  } catch (error) {
    console.error("Error in protectPdf controller:", error);
    res.status(500).json({ error: "Failed to protect the PDF" });
  }
};

export const unprotectPdf = async (req, res) => {
  const convertapi = new ConvertAPI("Zy9MZLFiq4RN2DsifaEJO7K0WGcXOIlG");
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    // Full path of uploaded protected PDF
    const inputPath = path.resolve(req.file.path);
    const userPassword = req.body.password;

    // Convert PDF → Unprotected PDF using ConvertAPI
    const result = await convertapi.convert("unprotect", {
      File: inputPath,
      Password: userPassword,
    });

    // Get hosted URL of unprotected PDF
    const unprotectedUrl = result.file.url;
    console.log("Unprotected PDF URL:", unprotectedUrl);

    // Send URL back to frontend
    return res.json({ downloadUrl: unprotectedUrl });
  } catch (error) {
    console.error("Error in unprotectPdf controller:", error);
    res.status(500).json({ error: "Failed to unprotect the PDF" });
  }
};

export const watermarkPdf = async (req, res) => {
  const convertapi = new ConvertAPI("Zy9MZLFiq4RN2DsifaEJO7K0WGcXOIlG");
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    // Full path of uploaded PDF
    const inputPath = path.resolve(req.file.path);
    const watermarkText = req.body.text;

    // Convert PDF → Watermarked PDF using ConvertAPI
    const result = await convertapi.convert("watermark", {
      File: inputPath,
      Text: watermarkText,
      FontName: "Georgia",
      FontSize: "16",
      FontColor: "#000000",
      Opacity: "30",
      PositionX: "500",
      PositionY: "40",
    });

    // Get hosted URL of watermarked PDF
    const watermarkedUrl = result.file.url;
    console.log("Watermarked PDF URL:", watermarkedUrl);

    // Send URL back to frontend
    return res.json({ downloadUrl: watermarkedUrl });
  } catch (error) {
    console.error("Error in watermarkPdf controller:", error);
    res.status(500).json({ error: "Failed to add watermark to the PDF" });
  }
};

export const pdfa = async (req, res) => {
  const convertapi = new ConvertAPI("Zy9MZLFiq4RN2DsifaEJO7K0WGcXOIlG");
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    // Full path of uploaded PDF
    const inputPath = path.resolve(req.file.path);

    // Convert PDF → PDF/A using ConvertAPI
    const result = await convertapi.convert("pdfa", { File: inputPath }, "pdf");

    // Get hosted URL of PDF/A file
    const pdfaUrl = result.file.url;
    console.log("PDF/A URL:", pdfaUrl);

    // Send URL back to frontend
    return res.json({ downloadUrl: pdfaUrl });
  } catch (error) {
    console.error("Error in pdfa controller:", error);
    res.status(500).json({ error: "Failed to convert PDF to PDF/A" });
  }
};

export const repairPdf = async (req, res) => {
  const convertapi = new ConvertAPI("Zy9MZLFiq4RN2DsifaEJO7K0WGcXOIlG");
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    // Full path of uploaded PDF
    const inputPath = path.resolve(req.file.path);

    // Convert PDF → Repaired PDF using ConvertAPI
    const result = await convertapi.convert("repair", { File: inputPath });

    // Get hosted URL of repaired PDF
    const repairedUrl = result.file.url;
    console.log("Repaired PDF URL:", repairedUrl);

    // Send URL back to frontend
    return res.json({ downloadUrl: repairedUrl });
  } catch (error) {
    console.error("Error in repairPdf controller:", error);
    res.status(500).json({ error: "Failed to repair the PDF" });
  }
};

export const addNumbersPdf = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    // Full path of uploaded PDF
    const inputPath = path.resolve(req.file.path);
    const pdfDoc = await PDFDocument.load(fs.readFileSync(inputPath));

    // Embed a standard font
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const pages = pdfDoc.getPages();

    // Add page numbers to each page
    pages.forEach((page, index) => {
      const { width, height } = page.getSize();
      const text = `Page ${index + 1}`;
      page.drawText(text, {
        x: width - 50,
        y: 20,
        size: 12,
        font,
        color: rgb(0, 0, 0),
      });
    });

    // Serialize the PDFDocument to bytes
    const pdfBytes = await pdfDoc.save();

    // Set headers for download
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", "attachment; filename=numbered.pdf");

    // Send the modified PDF
    res.send(pdfBytes);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to add page numbers to PDF" });
  }
};

export const signaturePdf = async (req, res) => {
  try {
    if (!req.file || !req.body.signature) {
      return res.status(400).json({ message: "No file or signature provided" });
    }

    // Full path of uploaded PDF and signature image
    const inputPath = path.resolve(req.file.path);
    const signaturePath = path.resolve(req.body.signature);

    const pdf = await PdfDocument.open(inputPath);

    // Sign the PDF with digital certificate and signature image
    await pdf.signDigitalSignature({
      certificatePath: "IronSoftware.pfx",
      certificatePassword: "123456",
      signingReason: "To show how to sign a PDF",
      signingLocation: "Chicago, USA",
      signatureImage: {
        SignatureImagePath: signaturePath, // Path to the signature image
      },
    });

    // Save the signed PDF to a buffer
    const signedBuffer = await pdf.saveAsBuffer();

    // Set headers for download
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", "attachment; filename=signed.pdf");

    // Send the modified PDF
    res.send(signedBuffer);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to add signature to PDF" });
  }
};

export const stripe = async (req, res) => {
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  try {
    const session = await stripe.checkout.sessions.create({
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: "PDF Service Payment",
            },
            unit_amount: 5000,
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: "http://localhost:5173/successful", // Set your success URL here
      cancel_url: "http://localhost:5173/cancel", // Set your cancel URL here
    });
    res.json({ url: session.url });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
