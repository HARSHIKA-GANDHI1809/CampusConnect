import bcrypt from "bcryptjs";
import prisma from "./lib/prisma.js";
import dotenv from "dotenv";

dotenv.config();

const createAdmin = async () => {
  try {
    const name = "CampusConnect Admin";
    const email = "admin@campusconnect.com";
    const password = process.env.ADMIN_PASSWORD;

    if (!password || password.length < 12) {
      throw new Error("Set ADMIN_PASSWORD in your .env file (minimum 12 characters).");
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const admin = await prisma.admin.upsert({
      where: { email },
      update: {
        name,
        password: hashedPassword,
      },
      create: {
        name,
        email,
        password: hashedPassword,
      },
    });

    console.log("Admin account created/updated:", admin.email);
  } catch (error) {
    console.error("Admin creation failed:", error.message);
  } finally {
    await prisma.$disconnect();
  }
};

createAdmin();