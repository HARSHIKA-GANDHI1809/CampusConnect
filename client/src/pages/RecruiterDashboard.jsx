
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BriefcaseBusiness,
  Users,
  PlusCircle,
  FileText,
  LogOut,
  Building2,
  ArrowUpRight,
  Clock,
} from "lucide-react";
import API from "../services/api";

function RecruiterDashboard() {
  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [jobsResponse, applicantsResponse] = await Promise.all([
          API.get("/recruiter/jobs"),
          API.get("/recruiter/applicants"),
        ]);

        setJobs(jobsResponse.data.jobs || []);
        setApplicants(applicantsResponse.data.applications || []);
      } catch (err) {
        console.error("Dashboard error:", err);
        setError(
          err.response?.data?.message ||
          "Unable to load recruiter dashboard"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("student");
    localStorage.removeItem("recruiter");

    navigate("/recruiter/login");
  };

  const recruiter = JSON.parse(
    localStorage.getItem("recruiter") || "{}"
  );

  const stats = [
    {
      title: "Total Jobs",
      value: jobs.length,
      icon: BriefcaseBusiness,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Total Applicants",
      value: applicants.length,
      icon: Users,
      color: "bg-purple-100 text-purple-600",
    },
    {
      title: "Shortlisted",
      value: applicants.filter(
        (item) => item.status === "Shortlisted"
      ).length,
      icon: FileText,
      color: "bg-green-100 text-green-600",
    },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading recruiter dashboard...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 p-6 hidden md:flex flex-col">
        <h1 className="text-2xl font-bold text-blue-600 mb-10">
          CampusConnect
        </h1>

        <nav className="space-y-3 flex-1">
          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-blue-50 text-blue-600 font-medium">
            <BriefcaseBusiness size={20} />
            Dashboard
          </button>

          <button
            onClick={() => navigate("/recruiter/jobs")}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-500 hover:bg-slate-50"
          >
            <Building2 size={20} />
            Manage Jobs
          </button>

          <button
            onClick={() => navigate("/recruiter/applicants")}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-500 hover:bg-slate-50"
          >
            <Users size={20} />
            Applicants
          </button>
        </nav>

        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-3 text-red-500 hover:bg-red-50 rounded-xl"
        >
          <LogOut size={20} />
          Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-10">
        <header className="flex justify-between items-center mb-10">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">
              Recruiter Dashboard
            </h2>
            <p className="text-slate-500 mt-1">
              Manage your jobs and applicants.
            </p>
          </div>

          <div className="text-right">
            <p className="font-semibold text-slate-800">
              {recruiter.name || "Recruiter"}
            </p>
            <p className="text-sm text-slate-500">
              {recruiter.company || "Company"}
            </p>
          </div>
        </header>

        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-6">
            {error}
          </div>
        )}

        {/* Welcome Banner */}
        <section className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-8 text-white mb-8">
          <h3 className="text-2xl font-bold mb-2">
            Welcome back, {recruiter.name || "Recruiter"}!
          </h3>
          <p className="text-blue-100 mb-6">
            Find the right talent for your organization.
          </p>

          <button
            onClick={() => navigate("/recruiter/jobs")}
            className="bg-white text-blue-600 px-5 py-3 rounded-xl font-semibold flex items-center gap-2 hover:bg-blue-50"
          >
            <PlusCircle size={19} />
            Post a New Job
          </button>
        </section>

        {/* Statistics */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm"
              >
                <div className="flex justify-between items-center mb-4">
                  <div className={`p-3 rounded-xl ${stat.color}`}>
                    <Icon size={23} />
                  </div>
                  <ArrowUpRight className="text-slate-300" />
                </div>

                <h3 className="text-3xl font-bold text-slate-800">
                  {stat.value.toString().padStart(2, "0")}
                </h3>

                <p className="text-slate-500 mt-1">{stat.title}</p>
              </div>
            );
          })}
        </section>

        {/* Recent Applicants */}
        <section className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-xl font-bold text-slate-800">
                Recent Applicants
              </h3>
              <p className="text-sm text-slate-500 mt-1">
                Students who applied for your jobs
              </p>
            </div>

            <button
              onClick={() => navigate("/recruiter/applicants")}
              className="text-blue-600 font-medium text-sm"
            >
              View All
            </button>
          </div>

          {applicants.length === 0 ? (
            <div className="text-center py-10 text-slate-400">
              <Users size={35} className="mx-auto mb-3" />
              No applicants yet.
            </div>
          ) : (
            <div className="space-y-4">
              {applicants.slice(0, 5).map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4 last:border-0"
                >
                  <div>
                    <h4 className="font-semibold text-slate-800">
                      {item.student.name}
                    </h4>
                    <p className="text-sm text-slate-500">
                      {item.student.email}
                    </p>
                    <p className="text-sm text-blue-600 mt-1">
                      {item.job.title}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Clock size={15} className="text-slate-400" />
                    <span className="text-sm text-slate-600">
                      {item.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default RecruiterDashboard;
