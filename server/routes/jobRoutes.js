
import express from "express";
import prisma from "../lib/prisma.js";

const router = express.Router();

// Get all jobs with their company profiles.
router.get("/", async (req, res) => {
  try {
    const jobs = await prisma.job.findMany({
      include: {
        companyProfile: {
          select: {
            id: true,
            name: true,
            about: true,
            website: true,
            location: true,
            industry: true,
            logoUrl: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.status(200).json({
      success: true,
      totalJobs: jobs.length,
      jobs,
    });
  } catch (error) {
    console.error("Fetch jobs error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch jobs",
    });
  }
});

export default router;
