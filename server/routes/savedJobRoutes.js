
import express from "express";
import prisma from "../lib/prisma.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Save a job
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

    const id = Number(jobId);

    const job = await prisma.job.findUnique({
      where: { id },
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    const existingSavedJob = await prisma.savedJob.findUnique({
      where: {
        studentId_jobId: {
          studentId,
          jobId: id,
        },
      },
    });

    if (existingSavedJob) {
      return res.status(409).json({
        success: false,
        message: "Job is already saved",
      });
    }

    const savedJob = await prisma.savedJob.create({
      data: {
        studentId,
        jobId: id,
      },
    });

    res.status(201).json({
      success: true,
      message: "Job saved successfully",
      savedJob,
    });
  } catch (error) {
    console.error("Save job error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to save job",
    });
  }
});

// Get all saved jobs of logged-in student
router.get("/", authMiddleware, async (req, res) => {
  try {
    const savedJobs = await prisma.savedJob.findMany({
      where: {
        studentId: req.studentId,
      },
      include: {
        job: true,
      },
      orderBy: {
        savedAt: "desc",
      },
    });

    res.status(200).json({
      success: true,
      totalSavedJobs: savedJobs.length,
      savedJobs,
    });
  } catch (error) {
    console.error("Fetch saved jobs error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch saved jobs",
    });
  }
});

// Remove a saved job
router.delete("/:jobId", authMiddleware, async (req, res) => {
  try {
    const jobId = Number(req.params.jobId);

    if (!Number.isInteger(jobId) || jobId <= 0) {
      return res.status(400).json({
        success: false,
        message: "A valid Job ID is required",
      });
    }

    const existingSavedJob = await prisma.savedJob.findUnique({
      where: {
        studentId_jobId: {
          studentId: req.studentId,
          jobId,
        },
      },
    });

    if (!existingSavedJob) {
      return res.status(404).json({
        success: false,
        message: "Saved job not found",
      });
    }

    await prisma.savedJob.delete({
      where: {
        studentId_jobId: {
          studentId: req.studentId,
          jobId,
        },
      },
    });

    res.status(200).json({
      success: true,
      message: "Saved job removed successfully",
    });
  } catch (error) {
    console.error("Remove saved job error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to remove saved job",
    });
  }
});

export default router;
