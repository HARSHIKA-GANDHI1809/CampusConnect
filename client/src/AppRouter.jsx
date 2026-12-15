import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Register from "./pages/Register.jsx";
import Login from "./pages/Login.jsx";
import App from "./App.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Profile from "./pages/Profile.jsx";
import MyApplications from "./pages/MyApplications.jsx";
import SavedJobs from "./pages/SavedJobs.jsx";
import RecruiterLogin from "./pages/RecruiterLogin.jsx";
import RecruiterRegister from "./pages/RecruiterRegister.jsx";
import RecruiterDashboard from "./pages/RecruiterDashboard.jsx";
import RecruiterJobs from "./pages/RecruiterJobs.jsx";
import RecruiterApplicants from "./pages/RecruiterApplicants.jsx";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import AdminProtectedRoute from "./components/AdminProtectedRoute";
import AdminStudents from "./pages/AdminStudents";
import AdminRecruiters from "./pages/AdminRecruiters";
import AdminJobs from "./pages/AdminJobs";
import AdminApplications from "./pages/AdminApplications";
import AdminCompanies from "./pages/AdminCompanies";
import StudentProfile from "./pages/StudentProfile.jsx";
import CompanyDetails from "./pages/CompanyDetails.jsx";
function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route
       path="/profile"
       element={
      <ProtectedRoute role="student">
      <Profile />
      </ProtectedRoute>
      }
       />
       <Route
       path="/my-applications"
       element={
      <ProtectedRoute role="student">
      <MyApplications />
      </ProtectedRoute>
        }
       />
       <Route
        path="/saved-jobs"
        element={
      <ProtectedRoute role="student">
      <SavedJobs />
     </ProtectedRoute>
      }
      />
      <Route
         path="/recruiter/login"
         element={<RecruiterLogin />}
         />
         <Route
          path="/recruiter/register"
          element={<RecruiterRegister />}
         />

        <Route
         path="/recruiter/dashboard"
          element={
        <ProtectedRoute role="recruiter">
         <RecruiterDashboard />
        </ProtectedRoute>
         }
         />
        <Route
            path="/recruiter/jobs"
            element={
          <ProtectedRoute role="recruiter">
          <RecruiterJobs />
          </ProtectedRoute>
          }
         />
        <Route
         path="/recruiter/applicants"
        element={
         <ProtectedRoute role="recruiter">
         <RecruiterApplicants />
        </ProtectedRoute>
        }
        />
         <Route path="/admin/login" element={<AdminLogin />} />
         {/* Admin Routes */}
         <Route
          path="/admin/login"
          element={<AdminLogin />}
        />
         <Route
          path="/admin/dashboard"
         element={
          <AdminProtectedRoute>
         <AdminDashboard />
        </AdminProtectedRoute>
         }
        />
        <Route
         path="/admin/students"
         element={
        <AdminProtectedRoute>
         <AdminStudents />
         </AdminProtectedRoute>
        }
        />
          <Route
        path="/admin/recruiters"
        element={
        <AdminProtectedRoute>
        <AdminRecruiters />
        </AdminProtectedRoute>
        }
      />
        <Route
       path="/admin/jobs"
      element={
        <AdminProtectedRoute>
      <AdminJobs />
       </AdminProtectedRoute>
      }
      />
      <Route
       path="/admin/applications"
        element={
       <AdminProtectedRoute>
      <AdminApplications />
      </AdminProtectedRoute>
      }
      />
        <Route
        path="/admin/companies"
        element={
       <AdminProtectedRoute>
        <AdminCompanies />
       </AdminProtectedRoute>
      }
       />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <App />
            </ProtectedRoute>
          }
        />
        <Route
         path="/student-profile"
         element={
         <ProtectedRoute role="student">
          <StudentProfile />
         </ProtectedRoute>
         }
        />
        <Route
         path="/companies/:companyId"
         element={
          <ProtectedRoute role="student">
          <CompanyDetails />
         </ProtectedRoute>
        }
        />
         <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default AppRouter;

