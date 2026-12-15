
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Search,
  BriefcaseBusiness,
  RefreshCw,
  Trash2,
} from "lucide-react";
import API from "../services/api";

function AdminJobs() {
  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  // Fetch all jobs
  const fetchJobs = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/admin/jobs");
      setJobs(response.data.jobs || []);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to fetch jobs"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  // Search jobs
  const filteredJobs = jobs.filter((job) =>
    job.title.toLowerCase().includes(search.toLowerCase()) ||
    job.company.toLowerCase().includes(search.toLowerCase()) ||
    job.location.toLowerCase().includes(search.toLowerCase()) ||
    job.jobType.toLowerCase().includes(search.toLowerCase())
  );

  // Delete job
  const handleDeleteJob = async (jobId, jobTitle) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${jobTitle}"? This will also permanently delete its applications and saved-job records.`
    );

    if (!confirmed) return;

    try {
      setDeletingId(jobId);
      setError("");

      await API.delete(`/admin/jobs/${jobId}`);

      setJobs((previousJobs) =>
        previousJobs.filter((job) => job.id !== jobId)
      );

      alert("Job deleted successfully!");

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to delete job"
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100">

      {/* Navbar */}
      <nav className="bg-white border-b px-6 py-4 flex justify-between items-center">

        <div className="flex items-center gap-3">
          <div className="bg-green-600 p-2 rounded-lg">
            <BriefcaseBusiness
              className="text-white"
              size={23}
            />
          </div>

          <h1 className="text-xl font-bold text-slate-800">
            Manage Jobs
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
            All Job Postings
          </h2>

          <p className="text-slate-500 mt-2">
            Monitor and manage jobs posted by recruiters on CampusConnect.
          </p>
        </div>

        {/* Search and Refresh */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 mb-6">

          <div className="flex flex-col md:flex-row gap-4">

            <div className="relative flex-1">
              <Search
                size={19}
                className="absolute left-3 top-3 text-slate-400"
              />

              <input
                type="text"
                placeholder="Search title, company, location or job type..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full border border-slate-200 rounded-lg pl-10 pr-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <button
              onClick={fetchJobs}
              disabled={loading}
              className="flex items-center justify-center gap-2 border px-5 py-3 rounded-lg text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                size={17}
                className={loading ? "animate-spin" : ""}
              />

              {loading ? "Refreshing..." : "Refresh"}
            </button>

          </div>

          <p className="text-sm text-slate-500 mt-4">
            Total job postings:{" "}
            <span className="font-bold text-green-600">
              {jobs.length}
            </span>
          </p>

        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-5">
            {error}
          </div>
        )}

        {/* Jobs Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">

          <div className="overflow-x-auto">

            <table className="w-full text-left">

              {/* Table Header */}
              <thead className="bg-slate-50 border-b">
                <tr>

                  <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                    Job ID
                  </th>

                  <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                    Job Title
                  </th>

                  <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                    Company
                  </th>

                  <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                    Location
                  </th>

                  <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                    Job Type
                  </th>

                  <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                    Recruiter
                  </th>

                  <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                    Posted On
                  </th>

                  <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                    Action
                  </th>

                </tr>
              </thead>

              {/* Table Body */}
              <tbody className="divide-y divide-slate-100">

                {loading ? (

                  <tr>
                    <td
                      colSpan="8"
                      className="text-center py-10 text-slate-500"
                    >
                      Loading jobs...
                    </td>
                  </tr>

                ) : filteredJobs.length === 0 ? (

                  <tr>
                    <td
                      colSpan="8"
                      className="text-center py-10 text-slate-500"
                    >
                      No jobs found.
                    </td>
                  </tr>

                ) : (

                  filteredJobs.map((job) => (

                    <tr
                      key={job.id}
                      className="hover:bg-slate-50 transition"
                    >

                      <td className="px-6 py-4 text-sm text-slate-600">
                        #{job.id}
                      </td>

                      <td className="px-6 py-4 text-sm font-medium text-slate-800">
                        {job.title}
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-600">
                        {job.company}
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-600">
                        {job.location}
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-600">
                        {job.jobType}
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-600">
                        {job.recruiter?.name || "Not assigned"}
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-600">
                        {new Date(job.createdAt).toLocaleDateString()}
                      </td>

                      {/* Delete Button */}
                      <td className="px-6 py-4">

                        <button
                          onClick={() =>
                            handleDeleteJob(job.id, job.title)
                          }
                          disabled={deletingId === job.id}
                          className="text-red-600 hover:text-red-800 disabled:opacity-50"
                          title="Delete job"
                        >
                          <Trash2
                            size={18}
                            className={
                              deletingId === job.id
                                ? "animate-pulse"
                                : ""
                            }
                          />
                        </button>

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

export default AdminJobs;
