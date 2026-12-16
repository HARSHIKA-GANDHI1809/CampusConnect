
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
  Sparkles,
  ChevronRight,
  Menu,
  X,
  Target,
  CheckCircle2,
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const student = JSON.parse(localStorage.getItem("student") || "{}");

  const [jobs, setJobs] = useState([]);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [jobsError, setJobsError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const [applicationStats, setApplicationStats] = useState({
    totalApplications: 0,
    shortlistedApplications: 0,
  });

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

  const fetchApplicationStats = async () => {
    try {
      const response = await API.get("/applications/my-applications");

      setApplicationStats({
        totalApplications: response.data.totalApplications || 0,
        shortlistedApplications:
          response.data.shortlistedApplications || 0,
      });
    } catch (error) {
      console.error("Error fetching application statistics:", error);
    }
  };

  useEffect(() => {
    fetchApplicationStats();
  }, []);

  useEffect(() => {
    const fetchSavedJobs = async () => {
      try {
        const response = await API.get("/saved-jobs");
        const ids = (response.data.savedJobs || []).map(
          (item) => item.jobId
        );
        setSavedJobIds(ids);
      } catch (error) {
        console.error("Error fetching saved jobs:", error);
      }
    };

    fetchSavedJobs();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("student");
    navigate("/login");
  };

  const handleProfile = () => {
    navigate("/profile");
  };

  const scrollToJobs = () => {
    document.getElementById("jobs-section")?.scrollIntoView({
      behavior: "smooth",
    });
    setMobileMenuOpen(false);
  };

  const handleApply = async (job) => {
    try {
      setLoadingProfile(true);
      setApplicationMessage("");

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

      await fetchApplicationStats();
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

        setSavedMessage("Job removed from saved jobs.");
      } else {
        await API.post("/saved-jobs", { jobId });

        setSavedJobIds((prev) => [...prev, jobId]);

        setSavedMessage("Job saved successfully.");
      }
    } catch (error) {
      setSavedMessage(
        error.response?.data?.message ||
          "Unable to update saved job."
      );
    }
  };

  const filteredJobs = jobs.filter((job) => {
    const search = searchTerm.toLowerCase();

    return (
      job.title?.toLowerCase().includes(search) ||
      job.company?.toLowerCase().includes(search) ||
      job.location?.toLowerCase().includes(search)
    );
  });

  const stats = [
    {
      title: "Available Opportunities",
      value: jobs.length.toString().padStart(2, "0"),
      subtitle: "Explore new openings",
      icon: BriefcaseBusiness,
      color: "bg-blue-50 text-blue-600",
      accent: "bg-blue-500",
    },
    {
      title: "My Applications",
      value: applicationStats.totalApplications
        .toString()
        .padStart(2, "0"),
      subtitle: "Track your progress",
      icon: FileText,
      color: "bg-violet-50 text-violet-600",
      accent: "bg-violet-500",
    },
    {
      title: "Shortlisted",
      value: applicationStats.shortlistedApplications
        .toString()
        .padStart(2, "0"),
      subtitle: "You're making progress",
      icon: TrendingUp,
      color: "bg-emerald-50 text-emerald-600",
      accent: "bg-emerald-500",
    },
  ];

  const navigationItems = [
    {
      label: "Dashboard",
      icon: LayoutDashboard,
      active: true,
      action: () => window.scrollTo({ top: 0, behavior: "smooth" }),
    },
    {
      label: "Browse Jobs",
      icon: BriefcaseBusiness,
      action: scrollToJobs,
    },
    {
      label: "My Applications",
      icon: FileText,
      action: () => navigate("/my-applications"),
    },
    {
      label: "Saved Jobs",
      icon: Bookmark,
      action: () => navigate("/saved-jobs"),
    },
    {
      label: "My Profile",
      icon: UserRound,
      action: handleProfile,
    },
  ];

  const SidebarContent = () => (
    <>
      <div className="flex items-center gap-3 px-6 py-7">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-500 shadow-lg shadow-blue-500/25">
          <GraduationCap size={25} className="text-white" />
        </div>

        <div>
          <h1 className="text-lg font-extrabold tracking-tight text-white">
            CampusConnect
          </h1>
          <p className="text-xs text-slate-400">
            Student Portal
          </p>
        </div>
      </div>

      <div className="mx-5 mb-6 h-px bg-white/10" />

      <div className="px-5">
        <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
          Workspace
        </p>

        <nav className="space-y-2">
          {navigationItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.label}
                onClick={item.action}
                className={`group flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 ${
                  item.active
                    ? "bg-blue-500 text-white shadow-lg shadow-blue-950/30"
                    : "text-slate-400 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon size={19} />
                {item.label}
                {item.active && (
                  <ChevronRight size={16} className="ml-auto" />
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto p-5">
        <div className="mb-5 rounded-2xl border border-white/10 bg-white/5 p-4">
          <div className="mb-2 flex items-center gap-2 text-blue-300">
            <Sparkles size={16} />
            <span className="text-xs font-semibold">
              Career tip
            </span>
          </div>
          <p className="text-xs leading-relaxed text-slate-400">
            Keep your profile updated to make a stronger impression on recruiters.
          </p>
          <button
            onClick={handleProfile}
            className="mt-3 text-xs font-semibold text-blue-300 hover:text-white"
          >
            Update profile →
          </button>
        </div>

        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-rose-300 transition hover:bg-rose-500/10"
        >
          <LogOut size={19} />
          Sign out
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-[#F5F7FC] text-slate-800">

      {/* DESKTOP SIDEBAR */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[265px] flex-col bg-[#111B35] md:flex">
        <SidebarContent />
      </aside>

      {/* MOBILE SIDEBAR */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            aria-label="Close menu"
            onClick={() => setMobileMenuOpen(false)}
            className="absolute inset-0 bg-slate-950/60"
          />

          <aside className="relative flex h-full w-[280px] flex-col bg-[#111B35] shadow-2xl">
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="absolute right-4 top-5 text-slate-400 hover:text-white"
            >
              <X size={22} />
            </button>
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* MAIN CONTENT */}
      <main className="min-h-screen md:ml-[265px]">

        {/* TOP HEADER */}
        <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-slate-200/80 bg-white/90 px-5 backdrop-blur-xl md:px-9">

          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 md:hidden"
            >
              <Menu size={22} />
            </button>

            <div>
              <p className="text-xs font-medium text-slate-400">
                Workspace / Overview
              </p>
              <h2 className="text-base font-bold text-[#17233D] md:text-lg">
                Student Dashboard
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3 md:gap-5">
            <button
              className="relative rounded-xl border border-slate-200 p-2.5 text-slate-500 transition hover:bg-slate-50 hover:text-blue-600"
              aria-label="Notifications"
            >
              <Bell size={19} />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full border-2 border-white bg-rose-500" />
            </button>

            <div className="hidden h-8 w-px bg-slate-200 sm:block" />

            <button
              onClick={handleProfile}
              className="flex items-center gap-3 text-left"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 text-sm font-bold text-white shadow-md shadow-blue-500/20">
                {student.name?.charAt(0)?.toUpperCase() || "S"}
              </div>

              <div className="hidden sm:block">
                <p className="text-sm font-bold text-slate-800">
                  {student.name || "Student"}
                </p>
                <p className="text-xs text-slate-400">
                  Student Account
                </p>
              </div>
            </button>
          </div>
        </header>

        <div className="mx-auto max-w-[1500px] space-y-8 p-5 md:p-9">

          {/* WELCOME HERO */}
          <section className="relative isolate overflow-hidden rounded-[28px] bg-[#17294F] px-6 py-8 shadow-xl shadow-blue-950/10 md:px-10 md:py-10">

            <div className="absolute -right-20 -top-28 -z-10 h-80 w-80 rounded-full bg-blue-500/30 blur-3xl" />
            <div className="absolute -bottom-32 right-1/4 -z-10 h-64 w-64 rounded-full bg-violet-500/20 blur-3xl" />

            <div className="absolute right-10 top-10 hidden h-48 w-48 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] lg:flex">
              <div className="flex h-32 w-32 items-center justify-center rounded-full border border-white/10 bg-white/[0.05]">
                <GraduationCap size={70} className="text-blue-200" />
              </div>
            </div>

            <div className="relative max-w-2xl">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-300/20 bg-blue-400/10 px-3 py-1.5 text-xs font-semibold text-blue-200">
                <Sparkles size={14} />
                Your career journey starts here
              </div>

              <p className="mb-2 text-sm font-medium text-blue-200">
                Welcome back,
              </p>

              <h1 className="mb-4 text-3xl font-extrabold tracking-tight text-white md:text-4xl">
                Hello, {student.name?.split(" ")[0] || "Student"}!
              </h1>

              <p className="max-w-xl text-sm leading-7 text-slate-300 md:text-base">
                Discover exciting internships, connect with leading companies,
                and take the next step toward your dream career.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <button
                  onClick={scrollToJobs}
                  className="flex items-center gap-2 rounded-xl bg-blue-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-950/30 transition hover:-translate-y-0.5 hover:bg-blue-400"
                >
                  Explore opportunities
                  <ArrowUpRight size={17} />
                </button>

                <button
                  onClick={handleProfile}
                  className="rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
                >
                  View my profile
                </button>
              </div>
            </div>

            <div className="relative mt-8 flex items-center gap-5 border-t border-white/10 pt-5 lg:max-w-2xl">
              <div className="flex -space-x-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#17294F] bg-blue-400 text-xs font-bold text-white">C</div>
                <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#17294F] bg-violet-400 text-xs font-bold text-white">C</div>
                <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#17294F] bg-emerald-400 text-xs font-bold text-white">C</div>
              </div>
              <p className="text-xs text-slate-300">
                Your next opportunity could be one application away.
              </p>
            </div>
          </section>

          {/* STATISTICS */}
          <section>
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-extrabold text-[#17233D]">
                  Your overview
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  A snapshot of your placement journey
                </p>
              </div>
              <div className="hidden items-center gap-2 text-xs font-medium text-slate-400 sm:flex">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                Live statistics
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {stats.map((stat) => {
                const Icon = stat.icon;

                return (
                  <div
                    key={stat.title}
                    className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-200/60"
                  >
                    <div className={`absolute left-0 top-0 h-1 w-full ${stat.accent}`} />

                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm font-medium text-slate-500">
                          {stat.title}
                        </p>
                        <h3 className="mt-3 text-4xl font-extrabold tracking-tight text-[#17233D]">
                          {stat.value}
                        </h3>
                        <p className="mt-2 text-xs text-slate-400">
                          {stat.subtitle}
                        </p>
                      </div>

                      <div className={`rounded-2xl p-3.5 ${stat.color}`}>
                        <Icon size={23} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* JOB SECTION */}
          <section id="jobs-section" className="scroll-mt-28">

            <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
              <div>
                <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.15em] text-blue-600">
                  <Target size={15} />
                  Discover opportunities
                </div>

                <h2 className="text-2xl font-extrabold tracking-tight text-[#17233D]">
                  Recommended for you
                </h2>

                <p className="mt-2 text-sm text-slate-400">
                  Explore internships and opportunities from top companies.
                </p>
              </div>

              <div className="relative w-full lg:w-[340px]">
                <Search
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="text"
                  placeholder="Search role, company or location..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-11 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10"
                />
              </div>
            </div>

            {applicationMessage && (
              <div className="mb-5 flex items-center gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-700">
                <CheckCircle2 size={18} />
                {applicationMessage}
              </div>
            )}

            {savedMessage && (
              <div className="mb-5 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-700">
                {savedMessage}
              </div>
            )}

            {loadingJobs && (
              <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
                <div className="mx-auto mb-4 h-9 w-9 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
                <p className="text-sm font-medium text-slate-500">
                  Finding opportunities for you...
                </p>
              </div>
            )}

            {!loadingJobs && jobsError && (
              <div className="rounded-2xl border border-rose-100 bg-rose-50 p-5 text-sm text-rose-600">
                {jobsError}
              </div>
            )}

            {!loadingJobs && !jobsError && filteredJobs.length === 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                  <BriefcaseBusiness size={30} />
                </div>
                <h3 className="font-bold text-slate-800">
                  No opportunities found
                </h3>
                <p className="mt-2 text-sm text-slate-400">
                  {jobs.length === 0
                    ? "There are currently no jobs available."
                    : "Try another keyword or company name."}
                </p>
              </div>
            )}

            {!loadingJobs && !jobsError && filteredJobs.length > 0 && (
              <>
                <div className="mb-4 flex items-center justify-between">
                  <p className="text-xs font-medium text-slate-400">
                    Showing {filteredJobs.length} opportunities
                  </p>
                  <p className="text-xs font-medium text-slate-400">
                    Latest opportunities
                  </p>
                </div>

                <div className="grid gap-5 xl:grid-cols-2">
                  {filteredJobs.map((job) => (
                    <article
                      key={job.id}
                      className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-900/5 md:p-6"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-4">
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-100 text-blue-600">
                            <Building2 size={27} />
                          </div>

                          <div className="min-w-0">
                            <h3 className="truncate text-base font-extrabold text-[#17233D] transition group-hover:text-blue-600">
                              {job.title}
                            </h3>

                            <button
                              onClick={() => {
                                if (job.companyId) {
                                  navigate(`/companies/${job.companyId}`);
                                }
                              }}
                              disabled={!job.companyId}
                              className={`mt-1 text-sm font-medium ${
                                job.companyId
                                  ? "text-blue-600 hover:underline"
                                  : "cursor-default text-slate-500"
                              }`}
                            >
                              {job.company}
                            </button>
                          </div>
                        </div>

                        <button
                          onClick={() => handleSaveJob(job.id)}
                          title={
                            savedJobIds.includes(job.id)
                              ? "Remove saved job"
                              : "Save job"
                          }
                          className={`rounded-xl border p-2.5 transition ${
                            savedJobIds.includes(job.id)
                              ? "border-blue-100 bg-blue-50 text-blue-600"
                              : "border-slate-100 text-slate-400 hover:border-blue-100 hover:bg-blue-50 hover:text-blue-600"
                          }`}
                        >
                          <Bookmark
                            size={19}
                            fill={
                              savedJobIds.includes(job.id)
                                ? "currentColor"
                                : "none"
                            }
                          />
                        </button>
                      </div>

                      <div className="mt-5 flex flex-wrap gap-2">
                        <span className="flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
                          <Clock size={13} />
                          {job.jobType}
                        </span>

                        <span className="flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
                          <MapPin size={13} />
                          {job.location}
                        </span>
                      </div>

                      <p className="mt-5 line-clamp-3 text-sm leading-6 text-slate-500">
                        {job.description || "Explore this opportunity and learn more about the role."}
                      </p>

                      <div className="mt-6 flex flex-col gap-4 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Stipend / Salary
                          </p>
                          <p className="mt-1 text-sm font-extrabold text-[#17233D]">
                            {job.stipend || "Not specified"}
                          </p>
                        </div>

                        <button
                          onClick={() => handleApply(job)}
                          disabled={
                            loadingProfile ||
                            applyingJobId === job.id
                          }
                          className="flex items-center justify-center gap-2 rounded-xl bg-[#17294F] px-5 py-3 text-sm font-bold text-white shadow-md shadow-blue-950/10 transition hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {loadingProfile
                            ? "Loading profile..."
                            : applyingJobId === job.id
                              ? "Applying..."
                              : "Apply Now"}
                          <ArrowUpRight size={17} />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </>
            )}
          </section>

          {/* FOOTER */}
          <footer className="border-t border-slate-200 py-6 text-center">
            <p className="text-xs text-slate-400">
              © 2026 CampusConnect. Built for your next opportunity.
            </p>
          </footer>
        </div>
      </main>

      {/* APPLICATION CONFIRMATION MODAL */}
      {showApplicationModal && selectedJob && applicationProfile && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#101828]/65 p-3 backdrop-blur-sm sm:p-5">
          <div className="flex max-h-[94vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">

            <div className="flex items-center justify-between border-b border-slate-100 bg-white p-5 sm:p-6">
              <div>
                <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-600">
                  <CheckCircle2 size={15} />
                  Application review
                </div>
                <h2 className="text-xl font-extrabold text-[#17233D]">
                  Confirm your application
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Review your information before submitting.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowApplicationModal(false)}
                className="rounded-xl p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-500"
              >
                <X size={21} />
              </button>
            </div>

            <div className="space-y-6 overflow-y-auto p-5 sm:p-6">

              <div className="rounded-2xl bg-gradient-to-r from-[#17294F] to-blue-700 p-5 text-white">
                <p className="mb-2 text-xs font-medium text-blue-200">
                  Applying for
                </p>
                <h3 className="text-lg font-extrabold">
                  {selectedJob.title}
                </h3>
                <p className="mt-2 text-sm text-blue-100">
                  {selectedJob.company} · {selectedJob.location}
                </p>
              </div>

              <section>
                <h3 className="mb-4 text-sm font-extrabold text-[#17233D]">
                  Personal Information
                </h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  {[
                    ["Phone", applicationProfile.phone],
                    ["Address", applicationProfile.address],
                  ].map(([label, value]) => (
                    <div key={label} className="rounded-xl bg-slate-50 p-4">
                      <p className="text-xs text-slate-400">{label}</p>
                      <p className="mt-1 break-words text-sm font-semibold text-slate-700">
                        {value || "Not provided"}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              <section>
                <h3 className="mb-4 text-sm font-extrabold text-[#17233D]">
                  Academic Information
                </h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  {[
                    ["College", applicationProfile.collegeName],
                    ["Course", applicationProfile.course],
                    ["Branch", applicationProfile.branch],
                    ["Current Year", applicationProfile.currentYear],
                    ["10th Percentage", applicationProfile.tenthPercentage],
                    ["12th Percentage", applicationProfile.twelfthPercentage],
                    ["CGPA", applicationProfile.cgpa],
                    ["Graduation Year", applicationProfile.graduationYear],
                  ].map(([label, value]) => (
                    <div key={label} className="rounded-xl bg-slate-50 p-4">
                      <p className="text-xs text-slate-400">{label}</p>
                      <p className="mt-1 text-sm font-semibold text-slate-700">
                        {value ?? "Not provided"}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              <section>
                <h3 className="mb-4 text-sm font-extrabold text-[#17233D]">
                  Professional Information
                </h3>
                <div className="space-y-4">
                  {[
                    [
                      "Skills",
                      Array.isArray(applicationProfile.skills)
                        ? applicationProfile.skills.join(", ")
                        : "",
                    ],
                    ["Projects", applicationProfile.projects],
                    [
                      "Internship Experience",
                      applicationProfile.internshipExperience,
                    ],
                  ].map(([label, value]) => (
                    <div key={label} className="rounded-xl bg-slate-50 p-4">
                      <p className="text-xs text-slate-400">{label}</p>
                      <p className="mt-1 whitespace-pre-wrap break-words text-sm font-semibold text-slate-700">
                        {value || "Not provided"}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              <section>
                <h3 className="mb-4 text-sm font-extrabold text-[#17233D]">
                  Professional Links
                </h3>

                <div className="space-y-3 text-sm">
                  {[
                    ["LinkedIn", applicationProfile.linkedinUrl],
                    ["GitHub", applicationProfile.githubUrl],
                    ["Resume", applicationProfile.resumeUrl],
                  ].map(([label, value]) => (
                    <div key={label} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 p-4">
                      <span className="font-medium text-slate-600">
                        {label}
                      </span>
                      {value ? (
                        <a
                          href={value}
                          target="_blank"
                          rel="noreferrer"
                          className="font-semibold text-blue-600 hover:underline"
                        >
                          View {label}
                        </a>
                      ) : (
                        <span className="text-slate-400">
                          Not provided
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-white p-5 sm:flex-row sm:justify-end sm:p-6">
              <button
                type="button"
                onClick={() => setShowApplicationModal(false)}
                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleSubmitApplication}
                disabled={applyingJobId !== null}
                className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:opacity-60"
              >
                {applyingJobId !== null
                  ? "Submitting..."
                  : "Confirm & Apply"}
                <ArrowUpRight size={17} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;

