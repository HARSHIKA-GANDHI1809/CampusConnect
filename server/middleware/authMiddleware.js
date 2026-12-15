
import jwt from "jsonwebtoken";

const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Access denied. No token provided.",
      });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Only allow student tokens
    if (!decoded.studentId || decoded.role !== "student")  {
      return res.status(403).json({
        success: false,
        message: "Access denied. Student access only.",
      });
    }

    req.studentId = decoded.studentId;
    next();

  }  catch (error) {
  console.log("JWT Verification Error:", error.message);

  return res.status(401).json({
    success: false,
    message: "Invalid or expired token",
  });
  }
};

export default authMiddleware;
