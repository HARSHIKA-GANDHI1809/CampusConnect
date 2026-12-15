
import express from "express";
import prisma from "../lib/prisma.js";

const router = express.Router();

// Get all companies
router.get("/", async (req, res) => {
  try {
    const companies = await prisma.company.findMany({
      orderBy: {
        name: "asc",
      },
      select: {
        id: true,
        name: true,
        about: true,
        website: true,
        contactEmail: true,
        contactPhone: true,
        location: true,
        industry: true,
        companySize: true,
        logoUrl: true,
      },
    });

    res.status(200).json({
      success: true,
      totalCompanies: companies.length,
      companies,
    });
  } catch (error) {
    console.error("Fetch companies error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch companies",
    });
  }
});

// Get individual company details and its jobs
router.get("/:companyId", async (req, res) => {
  try {
    const companyId = Number(req.params.companyId);

    if (!Number.isInteger(companyId) || companyId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid company ID",
      });
    }

    const company = await prisma.company.findUnique({
      where: {
        id: companyId,
      },
      include: {
        jobs: {
          select: {
            id: true,
            title: true,
            location: true,
            jobType: true,
            description: true,
            stipend: true,
            requirements: true,
            createdAt: true,
          },
          orderBy: {
            createdAt: "desc",
          },
        },
      },
    });

    if (!company) {
      return res.status(404).json({
        success: false,
        message: "Company not found",
      });
    }

    res.status(200).json({
      success: true,
      company,
    });
  } catch (error) {
    console.error("Fetch company details error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch company details",
    });
  }
});

export default router;
