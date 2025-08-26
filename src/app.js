import express from "express";
import cors from "cors";
import pdfRoutes from "./routes/pdfRoutes.js";
const app = express();

// allowing requests from all origins
app.use(cors());
app.use(express.json());

app.use("/api/pdf", pdfRoutes);

export default app;
