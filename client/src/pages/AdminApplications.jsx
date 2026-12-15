
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Search,
  FileText,
  RefreshCw,
} from "lucide-react";
import API from "../services/api";

function AdminApplications() {
  const navigate = useNavigate();

  const [applications, setApplications] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchApplications = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/admin/applications");
      setApplications(response.data.applications);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to fetch applications"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const filteredApplications = applications.filter((application) => {
    const studentName = application.student?.name || "";
    const studentEmail = application.student?.email || "";
    const jobTitle = application.job?.title || "";
    const company = application.job?.company || "";
    const status = application.status || "";

    const query = search.toLowerCase();

    return (
      studentName.toLowerCase().includes(query) ||
      studentEmail.toLowerCase().includes(query) ||
      jobTitle.toLowerCase().includes(query) ||
      company.toLowerCase().includes(query) ||
      status.toLowerCase().includes(query)
    );
  });

  const getStatusStyle = (status) => {
    switch (status) {
      case "Shortlisted":
        return "bg-green-100 text-green-700";

      case "Rejected":
        return "bg-red-100 text-red-700";

      case "Selected":
        return "bg-blue-100 text-blue-700";

      default:
        return "bg-yellow-100 text-yellow-700";
    }
  };
  const handleStatusChange = async (applicationId, newStatus) => {
  try {
    await API.patch(
      `/admin/applications/${applicationId}/status`,
      { status: newStatus }
    );

    setApplications((previousApplications) =>
      previousApplications.map((application) =>
        application.id === applicationId
          ? { ...application, status: newStatus }
          : application
      )
    );

    alert("Application status updated successfully!");

  } catch (err) {
    alert(
      err.response?.data?.message ||
      "Unable to update application status"
    );
  }
};

  return (
    <div className="min-h-screen bg-slate-100">

      {/* Navbar */}
      <nav className="bg-white border-b px-6 py-4 flex justify-between items-center">

        <div className="flex items-center gap-3">
          <div className="bg-orange-500 p-2 rounded-lg">
            <FileText className="text-white" size={23} />
          </div>

          <h1 className="text-xl font-bold text-slate-800">
            Manage Applications
          </h1>
        </div>

        <button
          onClick={() => navigate("/admin/dashboard")}
          className="flex items-center gap-2 text-blue-600 hover:bg-blue-50 px-4 py-2 rounded-lg"
        >
          <ArrowLeft size={18} />
          Dashboard
        </button>

      </nav>

      <main className="max-w-7xl mx-auto p-6 md:p-10">

        {/* Heading */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-slate-800">
            All Applications
          </h2>

          <p className="text-slate-500 mt-2">
            Monitor student applications and their recruitment status.
          </p>
        </div>

        {/* Search and Count */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 mb-6">

          <div className="flex flex-col md:flex-row gap-4">

            <div className="relative flex-1">
              <Search
                size={19}
                className="absolute left-3 top-3 text-slate-400"
              />

              <input
                type="text"
                placeholder="Search student, job, company or status..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full border border-slate-200 rounded-lg pl-10 pr-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <button
              onClick={fetchApplications}
              disabled={loading}
              className="flex items-center justify-center gap-2 border px-5 py-3 rounded-lg text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                size={17}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>

          </div>

          <p className="text-sm text-slate-500 mt-4">
            Total applications:{" "}
            <span className="font-bold text-orange-600">
              {applications.length}
            </span>
          </p>

        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-5">
            {error}
          </div>
        )}

        {/* Applications Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">

          <div className="overflow-x-auto">

            <table className="w-full text-left">

              <thead className="bg-slate-50 border-b">
                <tr>
                  <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                    Application ID
                  </th>

                  <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                    Student
                  </th>

                  <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                    Job
                  </th>

                  <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                    Company
                  </th>

                  <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                    Recruiter
                  </th>

                  <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                    Status
                  </th>

                  <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                    Applied On
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">

                {loading ? (
                  <tr>
                    <td colSpan="7" className="text-center py-10 text-slate-500">
                      Loading applications...
                    </td>
                  </tr>
                ) : filteredApplications.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="text-center py-10 text-slate-500">
                      No applications found.
                    </td>
                  </tr>
                ) : (
                  filteredApplications.map((application) => (
                    <tr
                      key={application.id}
                      className="hover:bg-slate-50 transition"
                    >

                      <td className="px-6 py-4 text-sm text-slate-600">
                        #{application.id}
                      </td>

                      <td className="px-6 py-4">
                        <p className="text-sm font-medium text-slate-800">
                          {application.student?.name || "Unknown"}
                        </p>
                        <p className="text-xs text-slate-500">
                          {application.student?.email || "—"}
                        </p>
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-800">
                        {application.job?.title || "Unknown"}
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-600">
                        {application.job?.company || "—"}
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-600">
                        {application.job?.recruiter?.name || "—"}
                      </td>

                      <td className="px-6 py-4">
                     <select
                    value={application.status}
                    onChange={(e) =>
                     handleStatusChange(application.id, e.target.value)
                     }
                    className="border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                     >
                     <option value="Applied">Applied</option>
                     <option value="Under Review">Under Review</option>
                     <option value="Shortlisted">Shortlisted</option>
                     <option value="Rejected">Rejected</option>
                     <option value="Selected">Selected</option>
                     </select>
                    </td>

                      <td className="px-6 py-4 text-sm text-slate-600">
                        {new Date(application.appliedAt).toLocaleDateString()}
                      </td>

                    </tr>
                  ))
                )}

              </tbody>

            </table>

          </div>
        </div>

      </main>
    </div>
  );
}

export default AdminApplications;
