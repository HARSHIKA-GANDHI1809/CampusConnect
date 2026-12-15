
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { UserRound, Mail, Hash, CalendarDays, ArrowLeft } from "lucide-react";
import API from "../services/api";

function Profile() {
  const navigate = useNavigate();

  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await API.get("/auth/profile", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setStudent(response.data.student);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to fetch profile."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-500">
        Loading profile...
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <p className="text-red-500">{error}</p>
        <button
          onClick={() => navigate("/login")}
          className="bg-blue-600 text-white px-5 py-2 rounded-lg"
        >
          Go to Login
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-5 md:p-10">

      <div className="max-w-3xl mx-auto">

        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-2 text-blue-600 mb-8 font-medium"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>

        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">

          <div className="bg-blue-600 p-8 text-white">
            <div className="w-20 h-20 rounded-full bg-white text-blue-600 flex items-center justify-center mb-4">
              <UserRound size={40} />
            </div>

            <h1 className="text-2xl font-bold">
              {student.name}
            </h1>

            <p className="text-blue-100 mt-1">
              Student Profile
            </p>
          </div>

          <div className="p-6 md:p-8">

            <h2 className="text-lg font-bold text-slate-800 mb-6">
              Personal Information
            </h2>

            <div className="space-y-6">

              <div className="flex items-center gap-4">
                <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                  <UserRound size={22} />
                </div>

                <div>
                  <p className="text-sm text-slate-400">
                    Full Name
                  </p>
                  <p className="font-semibold text-slate-800">
                    {student.name}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                  <Mail size={22} />
                </div>

                <div>
                  <p className="text-sm text-slate-400">
                    Email Address
                  </p>
                  <p className="font-semibold text-slate-800">
                    {student.email}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                  <Hash size={22} />
                </div>

                <div>
                  <p className="text-sm text-slate-400">
                    Student ID
                  </p>
                  <p className="font-semibold text-slate-800">
                    {student.id}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                  <CalendarDays size={22} />
                </div>

                <div>
                  <p className="text-sm text-slate-400">
                    Account Created
                  </p>
                  <p className="font-semibold text-slate-800">
                    {new Date(student.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;
