import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import prisma from "./lib/prisma.js";
import authRoutes from "./routes/authRoutes.js";
import jobRoutes from "./routes/jobRoutes.js";
import savedJobRoutes from "./routes/savedJobRoutes.js";
dotenv.config();
import applicationRoutes from "./routes/applicationRoutes.js";
import recruiterRoutes from "./routes/recruiterRoutes.js";
const app = express();
import adminRoutes from "./routes/adminRoutes.js";
import studentProfileRoutes from "./routes/studentProfileRoutes.js";
import companyRoutes from "./routes/companyRoutes.js";
import resumeRoutes from "./routes/resumeRoutes.js";
// Middleware
app.use(cors());
app.use(express.json());

// Home route
app.get("/", (req, res) => {
  res.send("CampusConnect Backend is Running!");
});

// Test API route
app.get("/api/test", (req, res) => {
  res.json({
    success: true,
    message: "CampusConnect API is working!",
  });
});

// Server
const PORT = process.env.PORT || 5000;
// Database connection test
app.get("/api/db-test", async (req, res) => {
  try {
    const studentCount = await prisma.student.count();

    res.json({
      success: true,
      message: "PostgreSQL connected successfully!",
      totalStudents: studentCount,
    });
  } catch (error) {
    console.error("Database error:", error);

    res.status(500).json({
      success: false,
      message: "Database connection failed",
    });
  }
});
app.use("/api/auth", authRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/saved-jobs", savedJobRoutes);
app.use("/api/recruiter", recruiterRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/student/profile", studentProfileRoutes);
app.use("/api/companies", companyRoutes);
app.use("/api/student/resume", resumeRoutes);
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
