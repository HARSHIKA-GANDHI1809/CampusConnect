
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, BriefcaseBusiness, MapPin, CalendarDays } from "lucide-react";
import API from "../services/api";

function MyApplications() {
  const navigate = useNavigate();

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const response = await API.get("/applications/my-applications");
        setApplications(response.data.applications || []);
      } catch (err) {
        console.error("Fetch applications error:", err);
        setError(
          err.response?.data?.message || "Unable to load applications"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, []);

  const getStatusStyle = (status) => {
    switch (status) {
      case "Shortlisted":
        return "bg-green-100 text-green-700";
      case "Rejected":
        return "bg-red-100 text-red-700";
      case "Under Review":
        return "bg-yellow-100 text-yellow-700";
      default:
        return "bg-blue-100 text-blue-700";
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-5 md:p-10">

      <button
        onClick={() => navigate("/")}
        className="flex items-center gap-2 text-blue-600 mb-8 hover:text-blue-800"
      >
        <ArrowLeft size={18} />
        Back to Dashboard
      </button>

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800">
          My Applications
        </h1>
        <p className="text-slate-500 mt-2">
          Track all the jobs you have applied for.
        </p>
      </div>

      {loading && (
        <p className="text-slate-500">Loading applications...</p>
      )}

      {!loading && error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-xl">
          {error}
        </div>
      )}

      {!loading && !error && applications.length === 0 && (
        <div className="bg-white p-10 rounded-2xl text-center">
          <BriefcaseBusiness
            size={40}
            className="mx-auto text-slate-300 mb-4"
          />
          <h2 className="text-lg font-semibold text-slate-700">
            No applications yet
          </h2>
          <p className="text-slate-500 mt-2">
            Apply for a job to see it here.
          </p>
          <button
            onClick={() => navigate("/")}
            className="mt-5 bg-blue-600 text-white px-5 py-2 rounded-lg"
          >
            Browse Jobs
          </button>
        </div>
      )}

      {!loading && !error && applications.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

          {applications.map((application) => (
            <div
              key={application.id}
              className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm"
            >
              <div className="flex justify-between items-start gap-3 mb-5">
                <div>
                  <h2 className="text-lg font-bold text-slate-800">
                    {application.job.title}
                  </h2>
                  <p className="text-slate-500 mt-1">
                    {application.job.company}
                  </p>
                </div>

                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusStyle(application.status)}`}
                >
                  {application.status}
                </span>
              </div>

              <div className="space-y-3 text-sm text-slate-500">
                <p className="flex items-center gap-2">
                  <MapPin size={16} />
                  {application.job.location}
                </p>

                <p className="flex items-center gap-2">
                  <BriefcaseBusiness size={16} />
                  {application.job.jobType}
                </p>

                <p className="flex items-center gap-2">
                  <CalendarDays size={16} />
                  Applied on:{" "}
                  {new Date(application.appliedAt).toLocaleDateString("en-IN")}
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100">
                <p className="text-sm text-slate-500">
                  Stipend: {application.job.stipend || "Not specified"}
                </p>
              </div>
            </div>
          ))}

        </div>
      )}

    </div>
  );
}

export default MyApplications;
