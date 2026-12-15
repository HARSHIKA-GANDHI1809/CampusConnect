
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  BriefcaseBusiness,
  FileText,
  UserRound,
  Bell,
  Search,
  TrendingUp,
  Bookmark,
  ArrowUpRight,
  LogOut,
  MapPin,
  Clock,
  Building2,
  GraduationCap,
} from "lucide-react";

import API from "./services/api";

function App() {
  const navigate = useNavigate();
  const [applyingJobId, setApplyingJobId] = useState(null);
  const [selectedJob, setSelectedJob] = useState(null);
  const [applicationProfile, setApplicationProfile] = useState(null);
  const [showApplicationModal, setShowApplicationModal] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [applicationMessage, setApplicationMessage] = useState("");
  const [savedJobIds, setSavedJobIds] = useState([]);
  const [savedMessage, setSavedMessage] = useState(""); 
  // Student information
  const student = JSON.parse(localStorage.getItem("student") || "{}");

  // Jobs state
  const [jobs, setJobs] = useState([]);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [jobsError, setJobsError] = useState("");

  // Search state
  const [searchTerm, setSearchTerm] = useState("");
  
  const [applicationStats, setApplicationStats] = useState({
  totalApplications: 0,
  shortlistedApplications: 0,
  });
  // Fetch jobs from backend
  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const response = await API.get("/jobs");

        setJobs(response.data.jobs || []);
      } catch (error) {
        console.error("Error fetching jobs:", error);

        setJobsError("Unable to load jobs. Please try again.");
      } finally {
        setLoadingJobs(false);
      }
    };

    fetchJobs();
  }, []);
  useEffect(() => {
  const fetchApplicationStats = async () => {
    try {
      const response = await API.get("/applications/my-applications");

      setApplicationStats({
        totalApplications: response.data.totalApplications,
        shortlistedApplications: response.data.shortlistedApplications,
      });
    } catch (error) {
      console.error("Error fetching application statistics:", error);
    }
  };

  fetchApplicationStats();
  }, []);
  useEffect(() => {
  const fetchSavedJobs = async () => {
    try {
      const response = await API.get("/saved-jobs");

      const ids = response.data.savedJobs.map(
        (item) => item.jobId
      );

      setSavedJobIds(ids);
    } catch (error) {
      console.error("Error fetching saved jobs:", error);
    }
  };

  fetchSavedJobs();
  }, []);
  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("student");

    navigate("/login");
  };

  // Navigate to profile
  const handleProfile = () => {
    navigate("/profile");
  };
   const handleApply = async (job) => {
   try {
    setLoadingProfile(true);
    setApplicationMessage("");

    // Fetch student's saved academic profile
    const response = await API.get("/student/profile");

    if (!response.data.profile) {
      setApplicationMessage(
        "Please complete your academic profile before applying."
      );
      navigate("/student-profile");
      return;
    }

    setApplicationProfile(response.data.profile);
    setSelectedJob(job);
    setShowApplicationModal(true);

   } catch (error) {
    setApplicationMessage(
      error.response?.data?.message ||
      "Unable to load your profile."
    );
   } finally {
    setLoadingProfile(false);
  }
  };
  const handleSubmitApplication = async () => {
  if (!selectedJob) return;

  try {
    setApplyingJobId(selectedJob.id);
    setApplicationMessage("");

    const response = await API.post("/applications", {
      jobId: selectedJob.id,
    });

    setApplicationMessage(response.data.message);
    setShowApplicationModal(false);

    // Refresh application statistics
    const statsResponse = await API.get(
      "/applications/my-applications"
    );

    setApplicationStats({
      totalApplications: statsResponse.data.totalApplications,
      shortlistedApplications:
        statsResponse.data.shortlistedApplications,
    });

  } catch (error) {
    setApplicationMessage(
      error.response?.data?.message ||
      "Unable to submit application."
    );
  } finally {
    setApplyingJobId(null);
  }
  };
const handleSaveJob = async (jobId) => {
  try {
    setSavedMessage("");

    if (savedJobIds.includes(jobId)) {
      await API.delete(`/saved-jobs/${jobId}`);

      setSavedJobIds((prev) =>
        prev.filter((id) => id !== jobId)
      );

      setSavedMessage("Job removed from saved jobs");
    } else {
      await API.post("/saved-jobs", { jobId });

      setSavedJobIds((prev) => [...prev, jobId]);

      setSavedMessage("Job saved successfully");
    }
  } catch (error) {
    setSavedMessage(
      error.response?.data?.message || "Unable to update saved job"
    );
  }
};
  // Filter jobs using search
  const filteredJobs = jobs.filter((job) => {
    const search = searchTerm.toLowerCase();

    return (
      job.title?.toLowerCase().includes(search) ||
      job.company?.toLowerCase().includes(search) ||
      job.location?.toLowerCase().includes(search)
    );
  });

  // Dashboard statistics
  const stats = [
  {
    title: "Available Jobs",
    value: jobs.length.toString().padStart(2, "0"),
    icon: BriefcaseBusiness,
    color: "bg-blue-100 text-blue-600",
  },
  {
    title: "My Applications",
    value: applicationStats.totalApplications.toString().padStart(2, "0"),
    icon: FileText,
    color: "bg-purple-100 text-purple-600",
  },
  {
    title: "Shortlisted",
    value: applicationStats.shortlistedApplications.toString().padStart(2, "0"),
    icon: TrendingUp,
    color: "bg-green-100 text-green-600",
  },
  ]; 

  return (
    <div className="min-h-screen bg-slate-50 flex">

      {/* SIDEBAR */}
      <aside className="hidden md:flex w-64 bg-white border-r border-slate-200 flex-col fixed h-screen">

        {/* Logo */}
        <div className="px-6 py-7 flex items-center gap-3">
          <div className="bg-blue-600 text-white p-2 rounded-xl">
            <GraduationCap size={25} />
          </div>

          <div>
            <h1 className="text-xl font-bold text-slate-800">
              CampusConnect
            </h1>
            <p className="text-xs text-slate-400">
              Student Portal
            </p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="px-4 mt-4 flex-1">

          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider px-3 mb-3">
            Menu
          </p>

          <button
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-blue-50 text-blue-600 font-semibold mb-2"
          >
            <LayoutDashboard size={20} />
            Dashboard
          </button>

          <button
            onClick={() => {
              document.getElementById("jobs-section")?.scrollIntoView({
                behavior: "smooth",
              });
            }}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-500 hover:bg-slate-50 hover:text-blue-600 transition mb-2"
          >
            <BriefcaseBusiness size={20} />
            Browse Jobs
          </button>

          <button
          onClick={() => navigate("/my-applications")}
           className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-500 hover:bg-slate-50 hover:text-blue-600 transition mb-2"
          >
           <FileText size={20} />
            My Applications
          </button>

         <button
          onClick={() => navigate("/saved-jobs")}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-500 hover:bg-slate-50 hover:text-blue-600 transition mb-2"
         >
         <Bookmark size={20} />
           Saved Jobs
          </button>

          <button
            onClick={handleProfile}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-500 hover:bg-slate-50 hover:text-blue-600 transition mb-2"
          >
            <UserRound size={20} />
            My Profile
          </button>
        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-slate-100">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-500 hover:bg-red-50 transition"
          >
            <LogOut size={20} />
            Logout
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 md:ml-64">

        {/* TOP NAVBAR */}
        <header className="bg-white border-b border-slate-200 px-5 md:px-8 py-4 flex items-center justify-between">

          <div>
            <h2 className="text-lg font-semibold text-slate-800">
              Student Dashboard
            </h2>

            <p className="text-sm text-slate-400">
              Manage your placement journey
            </p>
          </div>

          <div className="flex items-center gap-4">

            <button className="relative p-2 text-slate-500 hover:bg-slate-100 rounded-full">
              <Bell size={21} />

              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>

            <button
              onClick={handleProfile}
              className="flex items-center gap-3"
            >
              <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold">
                {student.name?.charAt(0)?.toUpperCase() || "S"}
              </div>

              <div className="hidden sm:block text-left">
                <p className="text-sm font-semibold text-slate-800">
                  {student.name || "Student"}
                </p>

                <p className="text-xs text-slate-400">
                  Student
                </p>
              </div>
            </button>

          </div>
        </header>

        {/* DASHBOARD BODY */}
        <div className="p-5 md:p-8">

          {/* WELCOME BANNER */}
          <section className="bg-gradient-to-r from-blue-600 to-blue-500 rounded-2xl p-6 md:p-8 text-white mb-8">

            <div className="flex flex-col md:flex-row justify-between items-center gap-6">

              <div>
                <p className="text-blue-100 text-sm mb-2">
                  Welcome back!
                </p>

                <h1 className="text-2xl md:text-3xl font-bold mb-3">
                  Hello, {student.name?.split(" ")[0] || "Student"}!
                </h1>

                <p className="text-blue-100 max-w-lg">
                  Discover new opportunities, apply for internships,
                  and take the next step in your career journey.
                </p>

                <button
                  onClick={() => {
                    document.getElementById("jobs-section")?.scrollIntoView({
                      behavior: "smooth",
                    });
                  }}
                  className="mt-5 bg-white text-blue-600 px-5 py-2.5 rounded-lg font-semibold hover:bg-blue-50 transition flex items-center gap-2"
                >
                  Explore Jobs
                  <ArrowUpRight size={18} />
                </button>
              </div>

              <div className="hidden md:flex bg-white/15 p-6 rounded-2xl">
                <GraduationCap size={90} />
              </div>

            </div>
          </section>

          {/* STATISTICS */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">

            {stats.map((stat, index) => {
              const Icon = stat.icon;

              return (
                <div
                  key={index}
                  className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm"
                >
                  <div className="flex items-center justify-between">

                    <div>
                      <p className="text-sm text-slate-500 mb-2">
                        {stat.title}
                      </p>

                      <h2 className="text-3xl font-bold text-slate-800">
                        {stat.value}
                      </h2>
                    </div>

                    <div className={`p-3 rounded-xl ${stat.color}`}>
                      <Icon size={24} />
                    </div>

                  </div>
                </div>
              );
            })}

          </section>

          {/* JOB SECTION */}
          <section id="jobs-section">

            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">

              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  Recommended Jobs
                </h2>

                <p className="text-sm text-slate-400 mt-1">
                  Explore the latest opportunities
                </p>
              </div>

              {/* Search */}
              <div className="relative w-full sm:w-72">
                <Search
                  size={19}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="text"
                  placeholder="Search jobs or companies..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

            </div>
            {/* APPLICATION MESSAGE */}
            {applicationMessage && (
              <div className="mb-5 p-4 rounded-xl bg-blue-50 text-blue-700">
            {applicationMessage}
            </div>
             )} 
             {savedMessage && (
              <div className="mb-5 p-4 rounded-xl bg-blue-50 text-blue-700">
             {savedMessage}
             </div>
             )}
            {/* Loading */}
            {loadingJobs && (
              <div className="bg-white p-10 rounded-2xl text-center border border-slate-100">
                <p className="text-slate-500">
                  Loading jobs...
                </p>
              </div>
            )}

            {/* Error */}
            {!loadingJobs && jobsError && (
              <div className="bg-red-50 border border-red-100 p-5 rounded-xl text-red-600">
                {jobsError}
              </div>
            )}

            {/* Empty jobs */}
            {!loadingJobs && !jobsError && filteredJobs.length === 0 && (
              <div className="bg-white p-10 rounded-2xl text-center border border-slate-100">
                <BriefcaseBusiness
                  size={40}
                  className="mx-auto text-slate-300 mb-3"
                />

                <h3 className="font-semibold text-slate-700">
                  No jobs found
                </h3>

                <p className="text-sm text-slate-400 mt-2">
                  {jobs.length === 0
                    ? "There are currently no jobs available."
                    : "Try searching with a different keyword."}
                </p>
              </div>
            )}

            {/* Job Cards */}
            {!loadingJobs && !jobsError && filteredJobs.length > 0 && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

                {filteredJobs.map((job) => (
                  <div
                    key={job.id}
                    className="bg-white p-5 md:p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition"
                  >

                    <div className="flex justify-between items-start mb-4">

                      <div className="flex items-center gap-3">

                        <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
                          <Building2 size={24} />
                        </div>

                        <div>
                          <h3 className="font-bold text-slate-800">
                            {job.title}
                          </h3>

                          <button
                         onClick={() => {
                          if (job.companyId) {
                          navigate(`/companies/${job.companyId}`);
                          }
                         }}
                        disabled={!job.companyId}
                         className={`text-sm text-left ${
                         job.companyId
                        ? "text-blue-600 hover:text-blue-800 hover:underline cursor-pointer"
                        : "text-slate-500 cursor-default"
                        }`}
                        >
                        {job.company}
                       </button>
                        </div>

                      </div>

                     <button
                      onClick={() => handleSaveJob(job.id)}
                      className={`transition ${
                      savedJobIds.includes(job.id)
                      ? "text-blue-600"
                      : "text-slate-400 hover:text-blue-600"
                     }`}
                    title={
                      savedJobIds.includes(job.id)
                     ? "Remove saved job"
                      : "Save job"
                    }
                    >
                   <Bookmark
                     size={20}
                      fill={savedJobIds.includes(job.id) ? "currentColor" : "none"}
                    />
                  </button>

                    </div>

                    <div className="flex flex-wrap gap-3 text-sm text-slate-500 mb-4">

                      <span className="flex items-center gap-1">
                        <MapPin size={15} />
                        {job.location}
                      </span>

                      <span className="flex items-center gap-1">
                        <Clock size={15} />
                        {job.jobType}
                      </span>

                    </div>

                    <p className="text-sm text-slate-500 leading-relaxed mb-5">
                      {job.description}
                    </p>

                    <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 pt-4 border-t border-slate-100">

                      <div>
                        <p className="text-xs text-slate-400">
                          Stipend
                        </p>

                        <p className="font-semibold text-slate-800">
                          {job.stipend || "Not specified"}
                        </p>
                      </div>

                      <button
                        onClick={() => handleApply(job)}
                        disabled={applyingJobId === job.id}
                       className="bg-blue-600 text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 transition flex items-center justify-center gap-2"
                      >
                       {loadingProfile && selectedJob?.id === job.id
                       ? "Loading Profile..."
                       : applyingJobId === job.id
                       ? "Applying..."
                       : "Apply Now"}
                        <ArrowUpRight size={16} />
                       </button>

                    </div>

                  </div>
                ))}

              </div>
            )}

          </section>

          {/* FOOTER */}
          <footer className="mt-10 py-5 border-t border-slate-200 text-center">
            <p className="text-sm text-slate-400">
              © 2026 CampusConnect. All rights reserved.
            </p>
          </footer>

        </div>

      </main>

      {/* APPLICATION CONFIRMATION MODAL */}
      {showApplicationModal && selectedJob && applicationProfile && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-xl">

            {/* Modal Header */}
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  Confirm Your Application
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Review your details before applying.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowApplicationModal(false)}
                className="text-slate-400 hover:text-red-500 text-2xl"
              >
                ×
              </button>
            </div>

            <div className="p-6 space-y-6">

              {/* Job Details */}
              <div className="bg-blue-50 rounded-xl p-4">
                <h3 className="font-bold text-blue-800">
                  {selectedJob.title}
                </h3>
                <p className="text-sm text-blue-600 mt-1">
                  {selectedJob.company} · {selectedJob.location}
                </p>
              </div>

              {/* Personal Details */}
              <section>
                <h3 className="font-bold text-slate-800 mb-3">
                  Personal Information
                </h3>

                <div className="grid sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-slate-400">Phone</p>
                    <p className="font-medium">{applicationProfile.phone || "Not provided"}</p>
                  </div>

                  <div>
                    <p className="text-slate-400">Address</p>
                    <p className="font-medium">{applicationProfile.address || "Not provided"}</p>
                  </div>
                </div>
              </section>

              <hr className="border-slate-100" />

              {/* Academic Details */}
              <section>
                <h3 className="font-bold text-slate-800 mb-3">
                  Academic Information
                </h3>

                <div className="grid sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-slate-400">College</p>
                    <p className="font-medium">{applicationProfile.collegeName || "Not provided"}</p>
                  </div>

                  <div>
                    <p className="text-slate-400">Course</p>
                    <p className="font-medium">{applicationProfile.course || "Not provided"}</p>
                  </div>

                  <div>
                    <p className="text-slate-400">Branch</p>
                    <p className="font-medium">{applicationProfile.branch || "Not provided"}</p>
                  </div>

                  <div>
                    <p className="text-slate-400">Current Year</p>
                    <p className="font-medium">{applicationProfile.currentYear || "Not provided"}</p>
                  </div>

                  <div>
                    <p className="text-slate-400">10th Percentage</p>
                    <p className="font-medium">
                      {applicationProfile.tenthPercentage ?? "Not provided"}
                    </p>
                  </div>

                  <div>
                    <p className="text-slate-400">12th Percentage</p>
                    <p className="font-medium">
                      {applicationProfile.twelfthPercentage ?? "Not provided"}
                    </p>
                  </div>

                  <div>
                    <p className="text-slate-400">CGPA</p>
                    <p className="font-medium">
                      {applicationProfile.cgpa ?? "Not provided"}
                    </p>
                  </div>

                  <div>
                    <p className="text-slate-400">Graduation Year</p>
                    <p className="font-medium">
                      {applicationProfile.graduationYear ?? "Not provided"}
                    </p>
                  </div>
                </div>
              </section>

              <hr className="border-slate-100" />

              {/* Professional Details */}
              <section>
                <h3 className="font-bold text-slate-800 mb-3">
                  Professional Information
                </h3>

                <div className="space-y-3 text-sm">
                  <div>
                    <p className="text-slate-400">Skills</p>
                    <p className="font-medium">
                      {Array.isArray(applicationProfile.skills)
                        ? applicationProfile.skills.join(", ") || "Not provided"
                        : "Not provided"}
                    </p>
                  </div>

                  <div>
                    <p className="text-slate-400">Projects</p>
                    <p className="font-medium whitespace-pre-wrap">
                      {applicationProfile.projects || "Not provided"}
                    </p>
                  </div>

                  <div>
                    <p className="text-slate-400">Internship Experience</p>
                    <p className="font-medium whitespace-pre-wrap">
                      {applicationProfile.internshipExperience || "Not provided"}
                    </p>
                  </div>
                </div>
              </section>

              <hr className="border-slate-100" />

              {/* Links */}
              <section>
                <h3 className="font-bold text-slate-800 mb-3">
                  Professional Links
                </h3>

                <div className="space-y-2 text-sm">
                  <p>
                    LinkedIn:{" "}
                    {applicationProfile.linkedinUrl ? (
                      <a
                        href={applicationProfile.linkedinUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-blue-600 underline break-all"
                      >
                        View Profile
                      </a>
                    ) : "Not provided"}
                  </p>

                  <p>
                    GitHub:{" "}
                    {applicationProfile.githubUrl ? (
                      <a
                        href={applicationProfile.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-blue-600 underline break-all"
                      >
                        View Profile
                      </a>
                    ) : "Not provided"}
                  </p>

                  <p>
                    Resume:{" "}
                    {applicationProfile.resumeUrl ? (
                      <a
                        href={applicationProfile.resumeUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-blue-600 underline"
                      >
                        View Resume
                      </a>
                    ) : "Not provided"}
                  </p>
                </div>
              </section>

            </div>

            {/* Modal Footer */}
            <div className="p-6 border-t border-slate-100 flex flex-col sm:flex-row justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowApplicationModal(false)}
                className="px-5 py-3 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleSubmitApplication}
                disabled={applyingJobId !== null}
                className="px-5 py-3 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 disabled:opacity-50"
              >
                {applyingJobId !== null
                  ? "Submitting..."
                  : "Confirm & Apply"}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}


export default App;
