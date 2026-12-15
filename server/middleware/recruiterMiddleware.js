import jwt from "jsonwebtoken";

const recruiterMiddleware = (req, res, next) => {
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

    if (decoded.role !== "recruiter" || !decoded.recruiterId) {
      return res.status(403).json({
        success: false,
        message: "Access denied. Recruiter access only.",
      });
    }

    req.recruiterId = decoded.recruiterId;

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired recruiter token",
    });
  }
};

export default recruiterMiddleware;