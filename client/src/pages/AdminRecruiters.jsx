
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Search,
  Building2,
  RefreshCw,
  Trash2,
} from "lucide-react";
import API from "../services/api";

function AdminRecruiters() {
  const navigate = useNavigate();

  const [recruiters, setRecruiters] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchRecruiters = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/admin/recruiters");
      setRecruiters(response.data.recruiters || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to fetch recruiters"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecruiters();
  }, []);

  // Search recruiters
  const filteredRecruiters = recruiters.filter((recruiter) =>
    recruiter.name.toLowerCase().includes(search.toLowerCase()) ||
    recruiter.company.toLowerCase().includes(search.toLowerCase()) ||
    recruiter.email.toLowerCase().includes(search.toLowerCase())
  );

  // Delete recruiter
  const handleDeleteRecruiter = async (recruiterId, recruiterName) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${recruiterName}? Their job postings will remain, but will no longer be linked to this recruiter.`
    );

    if (!confirmed) return;

    try {
      setError("");

      await API.delete(`/admin/recruiters/${recruiterId}`);

      setRecruiters((previousRecruiters) =>
        previousRecruiters.filter(
          (recruiter) => recruiter.id !== recruiterId
        )
      );

      alert("Recruiter deleted successfully!");

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to delete recruiter"
      );
    }
  };

  return (
    <div className="min-h-screen bg-slate-100">

      {/* Navbar */}
      <nav className="bg-white border-b px-6 py-4 flex justify-between items-center">

        <div className="flex items-center gap-3">
          <div className="bg-purple-600 p-2 rounded-lg">
            <Building2 className="text-white" size={23} />
          </div>

          <h1 className="text-xl font-bold text-slate-800">
            Manage Recruiters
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
            All Recruiters
          </h2>

          <p className="text-slate-500 mt-2">
            View and manage registered recruiters and their company details.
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
                placeholder="Search name, company or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full border border-slate-200 rounded-lg pl-10 pr-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <button
              onClick={fetchRecruiters}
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
            Total recruiters:{" "}
            <span className="font-bold text-purple-600">
              {recruiters.length}
            </span>
          </p>

        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-5">
            {error}
          </div>
        )}

        {/* Recruiters Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">

          <div className="overflow-x-auto">

            <table className="w-full text-left">

              <thead className="bg-slate-50 border-b">
                <tr>

                  <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                    Recruiter ID
                  </th>

                  <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                    Name
                  </th>

                  <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                    Company
                  </th>

                  <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                    Email
                  </th>

                  <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                    Registered On
                  </th>

                  <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                    Action
                  </th>

                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">

                {loading ? (

                  <tr>
                    <td
                      colSpan="6"
                      className="text-center py-10 text-slate-500"
                    >
                      Loading recruiters...
                    </td>
                  </tr>

                ) : filteredRecruiters.length === 0 ? (

                  <tr>
                    <td
                      colSpan="6"
                      className="text-center py-10 text-slate-500"
                    >
                      No recruiters found.
                    </td>
                  </tr>

                ) : (

                  filteredRecruiters.map((recruiter) => (

                    <tr
                      key={recruiter.id}
                      className="hover:bg-slate-50 transition"
                    >

                      <td className="px-6 py-4 text-sm text-slate-600">
                        #{recruiter.id}
                      </td>

                      <td className="px-6 py-4 text-sm font-medium text-slate-800">
                        {recruiter.name}
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-600">
                        {recruiter.company}
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-600">
                        {recruiter.email}
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-600">
                        {new Date(recruiter.createdAt).toLocaleDateString()}
                      </td>

                      {/* Delete Button */}
                      <td className="px-6 py-4">

                        <button
                          onClick={() =>
                            handleDeleteRecruiter(
                              recruiter.id,
                              recruiter.name
                            )
                          }
                          className="text-red-600 hover:text-red-800"
                          title="Delete recruiter"
                        >
                          <Trash2 size={18} />
                        </button>

                      </td>

                    </tr>

                  ))

                )}

              </tbody>

            </table>

          </div>
        </div>

        <p className="text-xs text-slate-400 mt-4">
          Recruiter passwords and password hashes are never displayed.
        </p>

      </main>
    </div>
  );
}

export default AdminRecruiters;
