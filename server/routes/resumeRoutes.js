
import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { randomUUID } from "crypto";

import prisma from "../lib/prisma.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

const uploadDirectory = path.join(
  process.cwd(),
  "uploads",
  "resumes"
);

fs.mkdirSync(uploadDirectory, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDirectory);
  },

  filename: (req, file, cb) => {
    cb(null, `${randomUUID()}.pdf`);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    const isPdf =
      file.mimetype === "application/pdf" &&
      path.extname(file.originalname).toLowerCase() === ".pdf";

    if (!isPdf) {
      return cb(new Error("Only PDF files are allowed."));
    }

    cb(null, true);
  },
});

router.post(
  "/upload",
  authMiddleware,
  upload.single("resume"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: "Please select a PDF resume.",
        });
      }

      // Check that the uploaded file starts with the PDF signature.
      const handle = await fs.promises.open(req.file.path, "r");
      const header = Buffer.alloc(5);

      try {
        await handle.read(header, 0, 5, 0);
      } finally {
        await handle.close();
      }

      if (header.toString() !== "%PDF-") {
        await fs.promises.unlink(req.file.path);

        return res.status(400).json({
          success: false,
          message: "The uploaded file is not a valid PDF.",
        });
      }

      const profile = await prisma.studentProfile.upsert({
        where: {
          studentId: req.studentId,
        },
        update: {
          resumeUrl: req.file.filename,
        },
        create: {
          studentId: req.studentId,
          resumeUrl: req.file.filename,
        },
      });

      return res.status(200).json({
        success: true,
        message: "Resume uploaded successfully!",
        resumeUrl: profile.resumeUrl,
      });
    } catch (error) {
      if (req.file?.path) {
        await fs.promises.unlink(req.file.path).catch(() => {});
      }

      console.error("Resume upload error:", error);

      return res.status(500).json({
        success: false,
        message: "Unable to upload resume.",
      });
    }
  }
);

export default router;
