
import express from "express";
import prisma from "../lib/prisma.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Get logged-in student's profile
router.get("/", authMiddleware, async (req, res) => {
  try {
    const profile = await prisma.studentProfile.findUnique({
      where: {
        studentId: req.studentId,
      },
    });

    res.status(200).json({
      success: true,
      profile,
    });
  } catch (error) {
    console.error("Fetch student profile error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch student profile",
    });
  }
});

// Create or update student profile
router.put("/", authMiddleware, async (req, res) => {
  try {
    const {
      phone,
      address,
      collegeName,
      course,
      branch,
      currentYear,
      tenthPercentage,
      twelfthPercentage,
      cgpa,
      graduationYear,
      skills,
      projects,
      internshipExperience,
      linkedinUrl,
      githubUrl,
      resumeUrl,
    } = req.body;

    const optionalNumber = (value) => {
      if (value === "" || value === null || value === undefined) {
        return null;
      }

      const number = Number(value);
      return Number.isFinite(number) ? number : NaN;
    };

    const tenth = optionalNumber(tenthPercentage);
    const twelfth = optionalNumber(twelfthPercentage);
    const currentCgpa = optionalNumber(cgpa);
    const graduation = optionalNumber(graduationYear);

    if (
      [tenth, twelfth].some(
        (value) => Number.isNaN(value) || (value !== null && (value < 0 || value > 100))
      ) ||
      Number.isNaN(currentCgpa) ||
      (currentCgpa !== null && (currentCgpa < 0 || currentCgpa > 10)) ||
      Number.isNaN(graduation) ||
      (graduation !== null &&
        (!Number.isInteger(graduation) || graduation < 2000 || graduation > 2100))
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter valid academic details. Percentages must be 0–100 and CGPA 0–10.",
      });
    }

    const profileData = {
      phone: phone?.trim() || null,
      address: address?.trim() || null,
      collegeName: collegeName?.trim() || null,
      course: course?.trim() || null,
      branch: branch?.trim() || null,
      currentYear: currentYear?.trim() || null,
      tenthPercentage: tenth,
      twelfthPercentage: twelfth,
      cgpa: currentCgpa,
      graduationYear: graduation,
      skills: Array.isArray(skills)
        ? skills.filter((skill) => typeof skill === "string").map((skill) => skill.trim()).filter(Boolean)
        : typeof skills === "string"
          ? skills.split(",").map((skill) => skill.trim()).filter(Boolean)
          : [],
      projects: projects?.trim() || null,
      internshipExperience: internshipExperience?.trim() || null,
      linkedinUrl: linkedinUrl?.trim() || null,
      githubUrl: githubUrl?.trim() || null,
      resumeUrl: resumeUrl?.trim() || null,
    };

    const profile = await prisma.studentProfile.upsert({
      where: {
        studentId: req.studentId,
      },
      update: profileData,
      create: {
        studentId: req.studentId,
        ...profileData,
      },
    });

    res.status(200).json({
      success: true,
      message: "Student profile saved successfully",
      profile,
    });
  } catch (error) {
    console.error("Save student profile error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to save student profile",
    });
  }
});

export default router;
