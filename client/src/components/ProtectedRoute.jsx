
import { Navigate } from "react-router-dom";

function ProtectedRoute({ children, role = "student" }) {
  const token = localStorage.getItem("token");

  const student = localStorage.getItem("student");
  const recruiter = localStorage.getItem("recruiter");

  if (!token) {
    return (
      <Navigate
        to={role === "recruiter" ? "/recruiter/login" : "/login"}
        replace
      />
    );
  }

  if (role === "student" && !student) {
    return <Navigate to="/login" replace />;
  }

  if (role === "recruiter" && !recruiter) {
    return <Navigate to="/recruiter/login" replace />;
  }

  return children;
}

export default ProtectedRoute;
