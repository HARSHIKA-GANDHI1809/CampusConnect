import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import prisma from "../lib/prisma.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

const router = express.Router();

// Admin Login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    // Find admin
    const admin = await prisma.admin.findUnique({
      where: { email: email.toLowerCase().trim() },
    });

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(
      password,
      admin.password
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Generate Admin JWT
    const token = jwt.sign(
      {
        adminId: admin.id,
        role: "admin",
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.status(200).json({
      success: true,
      message: "Admin login successful",
      token,
      admin: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
      },
    });

  } catch (error) {
    console.error("Admin login error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
});
// Admin Dashboard Statistics
router.get("/dashboard", adminMiddleware, async (req, res) => {
  try {
    const totalStudents = await prisma.student.count();
    const totalRecruiters = await prisma.recruiter.count();
    const totalJobs = await prisma.job.count();
    const totalApplications = await prisma.application.count();

    const totalShortlisted = await prisma.application.count({
      where: {
        status: "Shortlisted",
      },
    });

    res.status(200).json({
      success: true,
      stats: {
        totalStudents,
        totalRecruiters,
        totalJobs,
        totalApplications,
        totalShortlisted,
      },
    });
  } catch (error) {
    console.error("Admin dashboard error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch dashboard statistics",
    });
  }
});
// Get All Students (Admin Only)
router.get("/students", adminMiddleware, async (req, res) => {
  try {
    const students = await prisma.student.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.status(200).json({
      success: true,
      totalStudents: students.length,
      students,
    });

  } catch (error) {
    console.error("Fetch students error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch students",
    });
  }
});

// Get All Recruiters (Admin Only)
router.get("/recruiters", adminMiddleware, async (req, res) => {
  try {
    const recruiters = await prisma.recruiter.findMany({
      select: {
        id: true,
        name: true,
        company: true,
        email: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.status(200).json({
      success: true,
      totalRecruiters: recruiters.length,
      recruiters,
    });

  } catch (error) {
    console.error("Fetch recruiters error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch recruiters",
    });
  }
});

 // Get All Jobs (Admin Only)
router.get("/jobs", adminMiddleware, async (req, res) => {
  try {
    const jobs = await prisma.job.findMany({
      include: {
        recruiter: {
          select: {
            id: true,
            name: true,
            email: true,
            company: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.status(200).json({
      success: true,
      totalJobs: jobs.length,
      jobs,
    });

  } catch (error) {
    console.error("Fetch jobs error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch jobs",
    });
  }
});


// Get All Applications (Admin Only)
router.get("/applications", adminMiddleware, async (req, res) => {
  try {
    const applications = await prisma.application.findMany({
      include: {
        student: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        job: {
          include: {
            recruiter: {
              select: {
                id: true,
                name: true,
                company: true,
                email: true,
              },
            },
          },
        },
      },
      orderBy: {
        appliedAt: "desc",
      },
    });

    res.status(200).json({
      success: true,
      totalApplications: applications.length,
      applications,
    });

  } catch (error) {
    console.error("Fetch applications error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch applications",
    });
  }
});

 // Delete Job (Admin Only)
router.delete("/jobs/:jobId", adminMiddleware, async (req, res) => {
  try {
    const jobId = Number(req.params.jobId);

    if (!Number.isInteger(jobId) || jobId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid job ID",
      });
    }

    const existingJob = await prisma.job.findUnique({
      where: { id: jobId },
    });

    if (!existingJob) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    await prisma.job.delete({
      where: { id: jobId },
    });

    res.status(200).json({
      success: true,
      message: "Job deleted successfully",
    });

  } catch (error) {
    console.error("Delete job error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to delete job",
    });
  }
});

// Delete Student (Admin Only)
router.delete("/students/:studentId", adminMiddleware, async (req, res) => {
  try {
    const studentId = Number(req.params.studentId);

    if (!Number.isInteger(studentId) || studentId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID",
      });
    }

    const existingStudent = await prisma.student.findUnique({
      where: { id: studentId },
    });

    if (!existingStudent) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    await prisma.student.delete({
      where: { id: studentId },
    });

    res.status(200).json({
      success: true,
      message: "Student deleted successfully",
    });

  } catch (error) {
    console.error("Delete student error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to delete student",
    });
  }
});

// Delete Recruiter (Admin Only)
router.delete("/recruiters/:recruiterId", adminMiddleware, async (req, res) => {
  try {
    const recruiterId = Number(req.params.recruiterId);

    if (!Number.isInteger(recruiterId) || recruiterId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid recruiter ID",
      });
    }

    const existingRecruiter = await prisma.recruiter.findUnique({
      where: { id: recruiterId },
    });

    if (!existingRecruiter) {
      return res.status(404).json({
        success: false,
        message: "Recruiter not found",
      });
    }

    await prisma.recruiter.delete({
      where: { id: recruiterId },
    });

    res.status(200).json({
      success: true,
      message: "Recruiter deleted successfully",
    });

  } catch (error) {
    console.error("Delete recruiter error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to delete recruiter",
    });
  }
});

 // Update Application Status (Admin Only)
router.patch("/applications/:applicationId/status", adminMiddleware, async (req, res) => {
  try {
    const applicationId = Number(req.params.applicationId);
    const { status } = req.body;

    const allowedStatuses = [
      "Applied",
      "Under Review",
      "Shortlisted",
      "Rejected",
      "Selected",
    ];

    if (!Number.isInteger(applicationId) || applicationId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID",
      });
    }

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application status",
      });
    }

    const application = await prisma.application.findUnique({
      where: { id: applicationId },
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    const updatedApplication = await prisma.application.update({
      where: { id: applicationId },
      data: { status },
    });

    res.status(200).json({
      success: true,
      message: "Application status updated successfully",
      application: updatedApplication,
    });

  } catch (error) {
    console.error("Admin update application status error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update application status",
    });
  }
});

// Get all companies for admin
router.get("/companies", adminMiddleware, async (req, res) => {
  try {
    const companies = await prisma.company.findMany({
      orderBy: { createdAt: "desc" },
    });

    res.status(200).json({
      success: true,
      totalCompanies: companies.length,
      companies,
    });
  } catch (error) {
    console.error("Admin fetch companies error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to fetch companies",
    });
  }
});

// Create company
router.post("/companies", adminMiddleware, async (req, res) => {
  try {
    const {
      name,
      about,
      website,
      contactEmail,
      contactPhone,
      location,
      industry,
      companySize,
      logoUrl,
      bannerUrl,
    } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Company name is required",
      });
    }

    const company = await prisma.company.create({
      data: {
        name: name.trim(),
        about,
        website,
        contactEmail,
        contactPhone,
        location,
        industry,
        companySize,
        logoUrl,
        bannerUrl,
      },
    });

    res.status(201).json({
      success: true,
      message: "Company created successfully",
      company,
    });
  } catch (error) {
    console.error("Create company error:", error);

    res.status(error.code === "P2002" ? 409 : 500).json({
      success: false,
      message:
        error.code === "P2002"
          ? "A company with this name already exists"
          : "Unable to create company",
    });
  }
});

// Update company
router.patch("/companies/:companyId", adminMiddleware, async (req, res) => {
  try {
    const companyId = Number(req.params.companyId);

    if (!Number.isInteger(companyId) || companyId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid company ID",
      });
    }

    const allowedFields = [
      "name",
      "about",
      "website",
      "contactEmail",
      "contactPhone",
      "location",
      "industry",
      "companySize",
      "logoUrl",
      "bannerUrl",
    ];

    const data = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        data[field] =
          field === "name" && typeof req.body[field] === "string"
            ? req.body[field].trim()
            : req.body[field];
      }
    }

    if (data.name !== undefined && !data.name) {
      return res.status(400).json({
        success: false,
        message: "Company name cannot be empty",
      });
    }

    const company = await prisma.company.update({
      where: { id: companyId },
      data,
    });

    res.status(200).json({
      success: true,
      message: "Company updated successfully",
      company,
    });
  } catch (error) {
    console.error("Update company error:", error);

    res.status(error.code === "P2025" ? 404 : error.code === "P2002" ? 409 : 500).json({
      success: false,
      message:
        error.code === "P2025"
          ? "Company not found"
          : error.code === "P2002"
            ? "A company with this name already exists"
            : "Unable to update company",
    });
  }
});

// Delete company
router.delete("/companies/:companyId", adminMiddleware, async (req, res) => {
  try {
    const companyId = Number(req.params.companyId);

    if (!Number.isInteger(companyId) || companyId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid company ID",
      });
    }

    await prisma.company.delete({
      where: { id: companyId },
    });

    res.status(200).json({
      success: true,
      message: "Company deleted successfully",
    });
  } catch (error) {
    console.error("Delete company error:", error);

    res.status(error.code === "P2025" ? 404 : 500).json({
      success: false,
      message:
        error.code === "P2025"
          ? "Company not found"
          : "Unable to delete company",
    });
  }
});


export default router;