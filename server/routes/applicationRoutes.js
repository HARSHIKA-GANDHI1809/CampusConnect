
import express from "express";
import prisma from "../lib/prisma.js";
import authMiddleware from "../middleware/authMiddleware.js";
import { sendEmail } from "../utils/sendEmail.js";

const router = express.Router();

// Apply for a job
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { jobId } = req.body;
    const studentId = req.studentId;

    if (!jobId || !Number.isInteger(Number(jobId)) || Number(jobId) <= 0) {
      return res.status(400).json({
        success: false,
        message: "A valid Job ID is required",
      });
    }

    const numericJobId = Number(jobId);

    // Find job and its recruiter
    const job = await prisma.job.findUnique({
      where: { id: numericJobId },
      include: {
        recruiter: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    // Check student profile
    const profile = await prisma.studentProfile.findUnique({
      where: { studentId },
    });

    if (!profile) {
      return res.status(400).json({
        success: false,
        message: "Please complete your academic profile before applying.",
        redirectTo: "/student-profile",
      });
    }

    // Find student details
    const student = await prisma.student.findUnique({
      where: { id: studentId },
      select: {
        name: true,
        email: true,
      },
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student account not found",
      });
    }

    // Prevent duplicate applications
    const existingApplication = await prisma.application.findUnique({
      where: {
        studentId_jobId: {
          studentId,
          jobId: numericJobId,
        },
      },
    });

    if (existingApplication) {
      return res.status(409).json({
        success: false,
        message: "You have already applied for this job",
      });
    }

    // Save profile snapshot
    const profileSnapshot = {
      phone: profile.phone,
      address: profile.address,
      collegeName: profile.collegeName,
      course: profile.course,
      branch: profile.branch,
      currentYear: profile.currentYear,
      tenthPercentage: profile.tenthPercentage,
      twelfthPercentage: profile.twelfthPercentage,
      cgpa: profile.cgpa,
      graduationYear: profile.graduationYear,
      skills: profile.skills,
      projects: profile.projects,
      internshipExperience: profile.internshipExperience,
      linkedinUrl: profile.linkedinUrl,
      githubUrl: profile.githubUrl,
      resumeUrl: profile.resumeUrl,
    };

    // Create application
    const application = await prisma.application.create({
      data: {
        studentId,
        jobId: numericJobId,
        profileSnapshot,
      },
    });

    // Send email notifications without affecting application success
    const emailTasks = [];

    // Student confirmation email
    if (student.email) {
      emailTasks.push(
        sendEmail({
          to: student.email,
          subject: "CampusConnect - Application Submitted Successfully",
          text: `Hello ${student.name},

Your application for ${job.title} at ${job.company} has been submitted successfully.

You can check your application status from your CampusConnect dashboard.

Best regards,
CampusConnect Team`,
          html: `
            <h2>Application Submitted Successfully!</h2>
            <p>Hello ${student.name},</p>
            <p>Your application has been submitted successfully.</p>
            <p><strong>Job:</strong> ${job.title}</p>
            <p><strong>Company:</strong> ${job.company}</p>
            <p>You can check your application status from your CampusConnect dashboard.</p>
            <p>Best regards,<br/>CampusConnect Team</p>
          `,
        })
      );
    }

    // Recruiter notification email
    if (job.recruiter?.email) {
      emailTasks.push(
        sendEmail({
          to: job.recruiter.email,
          subject: "CampusConnect - New Job Application Received",
          text: `Hello ${job.recruiter.name},

A new application has been received for your job posting.

Job: ${job.title}
Company: ${job.company}
Applicant: ${student.name}
Applicant Email: ${student.email}

Please log in to your CampusConnect recruiter dashboard to review the application.

Best regards,
CampusConnect Team`,
          html: `
            <h2>New Application Received!</h2>
            <p>Hello ${job.recruiter.name},</p>
            <p>A student has applied for your job posting.</p>
            <p><strong>Job:</strong> ${job.title}</p>
            <p><strong>Company:</strong> ${job.company}</p>
            <p><strong>Applicant:</strong> ${student.name}</p>
            <p><strong>Applicant Email:</strong> ${student.email}</p>
            <p>Please log in to your CampusConnect recruiter dashboard to review the application.</p>
            <p>Best regards,<br/>CampusConnect Team</p>
          `,
        })
      );
    }

    const emailResults = await Promise.allSettled(emailTasks);

    emailResults.forEach((result) => {
      if (result.status === "rejected") {
        console.error("Application notification email failed:", result.reason);
      }
    });

    return res.status(201).json({
      success: true,
      message: "Application submitted successfully",
      application,
    });

  } catch (error) {
    console.error("Apply job error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to submit application",
    });
  }
});


// Get logged-in student's applications and statistics
router.get("/my-applications", authMiddleware, async (req, res) => {
  try {
    const studentId = req.studentId;

    const applications = await prisma.application.findMany({
      where: { studentId },
      include: { job: true },
      orderBy: { appliedAt: "desc" },
    });

    const totalApplications = applications.length;

    const shortlistedApplications = applications.filter(
      (application) => application.status === "Shortlisted"
    ).length;

    return res.status(200).json({
      success: true,
      totalApplications,
      shortlistedApplications,
      applications,
    });

  } catch (error) {
    console.error("Fetch applications error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch applications",
    });
  }
});

export default router;
