
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  ArrowLeft,
  Bookmark,
  MapPin,
  BriefcaseBusiness,
  Trash2,
} from "lucide-react";

import API from "../services/api";

function SavedJobs() {
  const navigate = useNavigate();

  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchSavedJobs();
  }, []);

  const fetchSavedJobs = async () => {
    try {
      const response = await API.get("/saved-jobs");
      setSavedJobs(response.data.savedJobs || []);
    } catch (err) {
      console.error("Fetch saved jobs error:", err);
      setError("Unable to load saved jobs.");
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (jobId) => {
    try {
      await API.delete(`/saved-jobs/${jobId}`);

      setSavedJobs((prev) =>
        prev.filter((item) => item.jobId !== jobId)
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to remove saved job."
      );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-5 md:p-10">

      {/* Back button */}
      <button
        onClick={() => navigate("/")}
        className="flex items-center gap-2 text-blue-600 mb-8 hover:text-blue-800"
      >
        <ArrowLeft size={18} />
        Back to Dashboard
      </button>

      {/* Heading */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800">
          Saved Jobs
        </h1>

        <p className="text-slate-500 mt-2">
          All your bookmarked job opportunities in one place.
        </p>
      </div>

      {/* Loading */}
      {loading && (
        <p className="text-slate-500">
          Loading saved jobs...
        </p>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-5">
          {error}
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && savedJobs.length === 0 && (
        <div className="bg-white p-10 rounded-2xl text-center">
          <Bookmark
            size={42}
            className="mx-auto text-slate-300 mb-4"
          />

          <h2 className="text-lg font-semibold text-slate-700">
            No saved jobs yet
          </h2>

          <p className="text-slate-500 mt-2">
            Bookmark jobs from your dashboard to find them here.
          </p>

          <button
            onClick={() => navigate("/")}
            className="mt-5 bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700"
          >
            Browse Jobs
          </button>
        </div>
      )}

      {/* Saved job cards */}
      {!loading && !error && savedJobs.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

          {savedJobs.map((item) => (
            <div
              key={item.id}
              className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm"
            >
              <div className="flex justify-between items-start gap-3 mb-5">

                <div>
                  <h2 className="text-lg font-bold text-slate-800">
                    {item.job.title}
                  </h2>

                  <p className="text-slate-500 mt-1">
                    {item.job.company}
                  </p>
                </div>

                <Bookmark
                  size={22}
                  className="text-blue-600"
                  fill="currentColor"
                />

              </div>

              <div className="space-y-3 text-sm text-slate-500">

                <p className="flex items-center gap-2">
                  <MapPin size={16} />
                  {item.job.location}
                </p>

                <p className="flex items-center gap-2">
                  <BriefcaseBusiness size={16} />
                  {item.job.jobType}
                </p>

              </div>

              <p className="text-sm text-slate-500 mt-4">
                Stipend: {item.job.stipend || "Not specified"}
              </p>

              <div className="mt-5 pt-4 border-t border-slate-100 flex justify-between items-center">

                <p className="text-xs text-slate-400">
                  Saved on:{" "}
                  {new Date(item.savedAt).toLocaleDateString("en-IN")}
                </p>

                <button
                  onClick={() => handleRemove(item.jobId)}
                  className="flex items-center gap-2 text-red-500 hover:text-red-700 text-sm font-semibold"
                >
                  <Trash2 size={16} />
                  Remove
                </button>

              </div>
            </div>
          ))}

        </div>
      )}

    </div>
  );
}

export default SavedJobs;
