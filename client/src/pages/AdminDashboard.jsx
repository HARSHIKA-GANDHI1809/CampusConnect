
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Users,
  Building2,
  BriefcaseBusiness,
  FileText,
  Award,
  LogOut,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";
import API from "../services/api";

function AdminDashboard() {
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalStudents: 0,
    totalRecruiters: 0,
    totalJobs: 0,
    totalApplications: 0,
    totalShortlisted: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const admin = JSON.parse(
    localStorage.getItem("admin") || "{}"
  );

 const fetchStats = async () => {
  try {
    setLoading(true);
    setError("");

    const response = await API.get("/admin/dashboard");

    setStats(response.data.stats);
  } catch (err) {
    setError(
      err.response?.data?.message ||
      "Unable to load dashboard statistics"
    );
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
    fetchStats();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("admin");
    navigate("/admin/login");
  };

  const statCards = [
    {
      title: "Total Students",
      value: stats.totalStudents,
      icon: Users,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Total Recruiters",
      value: stats.totalRecruiters,
      icon: Building2,
      color: "bg-purple-100 text-purple-600",
    },
    {
      title: "Total Jobs",
      value: stats.totalJobs,
      icon: BriefcaseBusiness,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "Applications",
      value: stats.totalApplications,
      icon: FileText,
      color: "bg-orange-100 text-orange-600",
    },
    {
      title: "Shortlisted",
      value: stats.totalShortlisted,
      icon: Award,
      color: "bg-pink-100 text-pink-600",
    },
    
  ];

  return (
    <div className="min-h-screen bg-slate-100">

      {/* Navbar */}
      <nav className="bg-white border-b px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-lg">
            <ShieldCheck className="text-white" size={24} />
          </div>

          <div>
            <h1 className="text-xl font-bold text-slate-800">
              CampusConnect
            </h1>
            <p className="text-xs text-slate-500">
              Administration Panel
            </p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="flex items-center gap-2 text-red-600 hover:bg-red-50 px-4 py-2 rounded-lg"
        >
          <LogOut size={18} />
          Logout
        </button>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto p-6 md:p-10">

        <div className="mb-8">
          <p className="text-sm text-blue-600 font-semibold">
            ADMINISTRATION
          </p>

          <h2 className="text-3xl font-bold text-slate-800 mt-2">
            Welcome, {admin.name || "Admin"}!
          </h2>

          <p className="text-slate-500 mt-2">
            Monitor and manage your CampusConnect platform.
          </p>
        </div>

        {/* Dashboard Heading */}
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-slate-800">
            Platform Overview
          </h3>

         <button
         onClick={fetchStats}
         disabled={loading}
         className="flex items-center gap-2 bg-white border px-4 py-2 rounded-lg text-slate-600 hover:bg-slate-50 disabled:opacity-50"
        >
        <RefreshCw
        size={16}
        className={loading ? "animate-spin" : ""}
        />
         {loading ? "Refreshing..." : "Refresh"}
        </button>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">

          {statCards.map((card) => {
            const Icon = card.icon;

            return (
              <div
                key={card.title}
                className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100"
              >
                <div className="flex justify-between items-center">

                  <div>
                    <p className="text-slate-500 text-sm">
                      {card.title}
                    </p>

                    <h3 className="text-3xl font-bold text-slate-800 mt-3">
                      {loading ? "..." : card.value}
                    </h3>
                  </div>

                  <div className={`p-4 rounded-xl ${card.color}`}>
                    <Icon size={26} />
                  </div>

                </div>
              </div>
            );
          })}

        </div>

        {/* Admin Management */}
<div className="bg-white rounded-2xl p-6 mt-8 shadow-sm border border-slate-100">

  <h3 className="text-lg font-bold text-slate-800 mb-2">
    Admin Control Center
  </h3>

  <p className="text-slate-500 text-sm mb-6">
    Manage students, recruiters, jobs and applications
    across CampusConnect.
  </p>

  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">

    <button
      onClick={() => navigate("/admin/students")}
      className="border border-blue-100 bg-blue-50 hover:bg-blue-100 p-5 rounded-xl text-left transition"
    >
      <Users className="text-blue-600 mb-3" size={25} />
      <h4 className="font-semibold text-slate-800">
        Manage Students
      </h4>
      <p className="text-xs text-slate-500 mt-1">
        View all registered students
      </p>
    </button>

   <button
  onClick={() => navigate("/admin/recruiters")}
  className="border border-purple-100 bg-purple-50 hover:bg-purple-100 p-5 rounded-xl text-left transition"
>
  <Building2 className="text-purple-600 mb-3" size={25} />

  <h4 className="font-semibold text-slate-800">
    Manage Recruiters
  </h4>

  <p className="text-xs text-slate-500 mt-1">
    View all registered recruiters
  </p>
</button>

    <button
    onClick={() => navigate("/admin/jobs")}
    className="border border-green-100 bg-green-50 hover:bg-green-100 p-5 rounded-xl text-left transition"
    >
    <BriefcaseBusiness className="text-green-600 mb-3" size={25} />

     <h4 className="font-semibold text-slate-800">
     Manage Jobs
     </h4>

     <p className="text-xs text-slate-500 mt-1">
     View all posted jobs
     </p>
    </button>

   <button
  onClick={() => navigate("/admin/applications")}
  className="border border-orange-100 bg-orange-50 hover:bg-orange-100 p-5 rounded-xl text-left transition"
>
  <FileText className="text-orange-600 mb-3" size={25} />

  <h4 className="font-semibold text-slate-800">
    Manage Applications
  </h4>

  <p className="text-xs text-slate-500 mt-1">
    View all student applications
  </p>
</button>
<button
  onClick={() => navigate("/admin/companies")}
  className="border border-indigo-100 bg-indigo-50 hover:bg-indigo-100 p-5 rounded-xl text-left transition cursor-pointer"
>
  <Building2 className="text-indigo-600 mb-3" size={25} />

  <h4 className="font-semibold text-slate-800">
    Manage Companies
  </h4>

  <p className="text-xs text-slate-500 mt-1">
    Add and manage company profiles
  </p>
</button>

  </div>
</div>

      </main>
    </div>
  );
}

export default AdminDashboard;
