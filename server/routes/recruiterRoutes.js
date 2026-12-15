
import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import prisma from "../lib/prisma.js";
import recruiterMiddleware from "../middleware/recruiterMiddleware.js";
import fs from "fs";
import path from "path";
import { sendEmail } from "../utils/sendEmail.js";

const router = express.Router();

// ==========================================
// RECRUITER REGISTRATION
// ==========================================

router.post("/register", async (req, res) => {
  try {
    const { name, company, email, password } = req.body;

    if (!name || !company || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters",
      });
    }

    const existingRecruiter = await prisma.recruiter.findUnique({
      where: { email },
    });

    if (existingRecruiter) {
      return res.status(409).json({
        success: false,
        message: "Recruiter email already registered",
      });
    }

    // Find company profile created by admin
    const companyProfile = await prisma.company.findFirst({
      where: {
        name: {
          equals: company.trim(),
          mode: "insensitive",
        },
      },
    });

    if (!companyProfile) {
      return res.status(400).json({
        success: false,
        message: "Company profile not found. Please contact the admin.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const recruiter = await prisma.recruiter.create({
      data: {
        name,
        company: companyProfile.name,
        email,
        password: hashedPassword,
        companyId: companyProfile.id,
      },
    });

    res.status(201).json({
      success: true,
      message: "Recruiter registered successfully",
      recruiter: {
        id: recruiter.id,
        name: recruiter.name,
        company: recruiter.company,
        companyId: recruiter.companyId,
        email: recruiter.email,
      },
    });
  } catch (error) {
    console.error("Recruiter registration error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to register recruiter",
    });
  }
});

// ==========================================
// RECRUITER LOGIN
// ==========================================

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const recruiter = await prisma.recruiter.findUnique({
      where: { email },
      include: {
        companyProfile: true,
      },
    });

    if (!recruiter) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      recruiter.password
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const token = jwt.sign(
      {
        recruiterId: recruiter.id,
        role: "recruiter",
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.status(200).json({
      success: true,
      message: "Recruiter login successful",
      token,
      recruiter: {
        id: recruiter.id,
        name: recruiter.name,
        company: recruiter.company,
        companyId: recruiter.companyId,
        email: recruiter.email,
        companyProfile: recruiter.companyProfile,
      },
    });
  } catch (error) {
    console.error("Recruiter login error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to login recruiter",
    });
  }
});

// ==========================================
// POST A NEW JOB
// ==========================================


router.post("/jobs", recruiterMiddleware, async (req, res) => {
  try {
    const {
      title,
      location,
      jobType,
      description,
      stipend,
      requirements,
    } = req.body;

    if (!title || !location || !jobType || !description) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required job details",
      });
    }

    // Get the logged-in recruiter and linked company.
    const recruiter = await prisma.recruiter.findUnique({
      where: { id: req.recruiterId },
      include: { companyProfile: true },
    });

    if (!recruiter) {
      return res.status(404).json({
        success: false,
        message: "Recruiter not found",
      });
    }

    // Ensure recruiter has a valid company profile.
    let companyProfile = recruiter.companyProfile;

    if (!companyProfile) {
      companyProfile = await prisma.company.findFirst({
        where: {
          name: {
            equals: recruiter.company.trim(),
            mode: "insensitive",
          },
        },
      });

      if (!companyProfile) {
        return res.status(400).json({
          success: false,
          message: "Your company is not linked. Please contact admin.",
        });
      }

      await prisma.recruiter.update({
        where: { id: recruiter.id },
        data: { companyId: companyProfile.id },
      });
    }

    // Company identity always comes from the database.
    const job = await prisma.job.create({
      data: {
        title: title.trim(),
        company: companyProfile.name,
        companyId: companyProfile.id,
        location: location.trim(),
        jobType,
        description,
        stipend: stipend || null,
        requirements: requirements || null,
        recruiterId: recruiter.id,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Job posted successfully",
      job,
    });
  } catch (error) {
    console.error("Post job error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to post job",
    });
  }
});
// ==========================================
// GET JOBS POSTED BY LOGGED-IN RECRUITER
// ==========================================

router.get("/jobs", recruiterMiddleware, async (req, res) => {
  try {
    const jobs = await prisma.job.findMany({
      where: {
        recruiterId: req.recruiterId,
      },
      include: {
        companyProfile: true,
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
    console.error("Fetch recruiter jobs error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch recruiter jobs",
    });
  }
});


// ==========================================
// GET APPLICANTS FOR RECRUITER'S JOBS
// ==========================================

router.get("/applicants", recruiterMiddleware, async (req, res) => {
  try {
    const applications = await prisma.application.findMany({
      where: {
        job: {
          recruiterId: req.recruiterId,
        },
      },
      include: {
        student: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        job: {
          select: {
            id: true,
            title: true,
            company: true,
            companyId: true,
          },
        },
      },
      orderBy: {
        appliedAt: "desc",
      },
    });

    // Include the academic and personal details saved
    // when the student submitted the application.
    const applicantsWithDetails = applications.map((application) => ({
      ...application,
      profileSnapshot: application.profileSnapshot || null,
    }));

    res.status(200).json({
      success: true,
      totalApplicants: applicantsWithDetails.length,
      applications: applicantsWithDetails,
    });
  } catch (error) {
    console.error("Fetch applicants error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch recruiter applicants",
    });
  }
});

 // ==========================================
 // DOWNLOAD APPLICANT RESUME
 // ==========================================

router.get(
  "/applications/:applicationId/resume",
  recruiterMiddleware,
  async (req, res) => {
    try {
      const applicationId = Number(req.params.applicationId);

      if (!Number.isInteger(applicationId) || applicationId <= 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid application ID",
        });
      }

      // Verify that this application belongs to the logged-in recruiter.
      const application = await prisma.application.findFirst({
        where: {
          id: applicationId,
          job: {
            recruiterId: req.recruiterId,
          },
        },
        select: {
          profileSnapshot: true,
        },
      });

      if (!application) {
        return res.status(404).json({
          success: false,
          message: "Application not found",
        });
      }

      const snapshot = application.profileSnapshot;

      const resumeFilename =
        snapshot &&
        typeof snapshot === "object" &&
        !Array.isArray(snapshot)
          ? snapshot.resumeUrl
          : null;

      if (
        typeof resumeFilename !== "string" ||
        !resumeFilename.toLowerCase().endsWith(".pdf") ||
        path.basename(resumeFilename) !== resumeFilename
      ) {
        return res.status(404).json({
          success: false,
          message: "Resume not available for this application",
        });
      }

      const uploadDirectory = path.resolve(
        process.cwd(),
        "uploads",
        "resumes"
      );

      const resumePath = path.resolve(
        uploadDirectory,
        resumeFilename
      );

      if (path.dirname(resumePath) !== uploadDirectory) {
        return res.status(400).json({
          success: false,
          message: "Invalid resume path",
        });
      }

      if (!fs.existsSync(resumePath)) {
        return res.status(404).json({
          success: false,
          message: "Resume file not found",
        });
      }

      return res.download(
        resumePath,
        "Student_Resume.pdf",
        (error) => {
          if (error) {
            console.error("Resume download error:", error);

            if (!res.headersSent) {
              res.status(500).json({
                success: false,
                message: "Unable to download resume",
              });
            }
          }
        }
      );

    } catch (error) {
      console.error("Recruiter resume download error:", error);

      return res.status(500).json({
        success: false,
        message: "Unable to download resume",
      });
    }
  }
);
// ==========================================
// UPDATE APPLICATION STATUS
// ==========================================

router.patch(
  "/applications/:applicationId/status",
  recruiterMiddleware,
  async (req, res) => {
    try {
      const applicationId = Number(req.params.applicationId);
      const { status } = req.body;

      const allowedStatuses = [
        "Under Review",
        "Shortlisted",
        "Rejected",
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

      // Find application belonging to this recruiter
      const application = await prisma.application.findFirst({
        where: {
          id: applicationId,
          job: {
            recruiterId: req.recruiterId,
          },
        },
        include: {
          student: {
            select: {
              name: true,
              email: true,
            },
          },
          job: {
            select: {
              title: true,
              company: true,
            },
          },
        },
      });

      if (!application) {
        return res.status(404).json({
          success: false,
          message: "Application not found",
        });
      }

      const previousStatus = application.status;

      // Update application status
      const updatedApplication = await prisma.application.update({
        where: {
          id: applicationId,
        },
        data: {
          status,
        },
      });

      // Send email only for a new Shortlisted or Rejected status
      if (
        previousStatus !== status &&
        ["Shortlisted", "Rejected"].includes(status) &&
        application.student?.email
      ) {
        try {
          await sendEmail({
            to: application.student.email,
            subject: `CampusConnect - Application ${status}`,
            text: `Hello ${application.student.name},

Your application status has been updated.

Job: ${application.job.title}
Company: ${application.job.company}
New Status: ${status}

Please log in to your CampusConnect dashboard to view your application.

Best regards,
CampusConnect Team`,
            html: `
              <h2>Application Status Update</h2>
              <p>Hello ${application.student.name},</p>
              <p>Your application status has been updated.</p>
              <p><strong>Job:</strong> ${application.job.title}</p>
              <p><strong>Company:</strong> ${application.job.company}</p>
              <p><strong>New Status:</strong> ${status}</p>
              <p>Please log in to your CampusConnect dashboard to view your application.</p>
              <p>Best regards,<br/>CampusConnect Team</p>
            `,
          });

          console.log(`${status} notification email sent successfully.`);
        } catch (emailError) {
          console.error("Status notification email failed:", emailError);
        }
      }

      return res.status(200).json({
        success: true,
        message: "Application status updated successfully",
        application: updatedApplication,
      });

    } catch (error) {
      console.error("Update application status error:", error);

      return res.status(500).json({
        success: false,
        message: "Unable to update application status",
      });
    }
  }
);


export default router;
