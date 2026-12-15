
import dotenv from "dotenv";
import { sendEmail } from "./utils/sendEmail.js";

dotenv.config();

const testEmail = async () => {
  try {
    await sendEmail({
      to: process.env.EMAIL_USER,
      subject: "CampusConnect - Email Test",
      text: "Congratulations! Your CampusConnect email notification system is working.",
      html: `
        <h2>Welcome to CampusConnect!</h2>
        <p>Your email notification system is working successfully.</p>
        <p>You can now receive application updates.</p>
      `,
    });

    console.log("Test email sent successfully!");
  } catch (error) {
    console.error("Email sending failed:", error.message);
  }
};

testEmail();
