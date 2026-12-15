
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Users,
  Mail,
  BriefcaseBusiness,
  CheckCircle,
  XCircle,
  Clock,
  RefreshCw,
  Eye,
  X,
  GraduationCap,
  ExternalLink,
  FileText,
  Download,
} from "lucide-react";
import API from "../services/api";

function RecruiterApplicants() {
  const navigate = useNavigate();

  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [selectedApplicant, setSelectedApplicant] = useState(null);
  const [downloadingResume, setDownloadingResume] = useState(false);

  const fetchApplicants = async () => {
    try {
      setError("");
      const response = await API.get("/recruiter/applicants");
      setApplicants(response.data.applications || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to fetch applicants.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplicants();
  }, []);

  const updateStatus = async (applicationId, status) => {
    try {
      setUpdatingId(applicationId);
      setError("");

      await API.patch(
        `/recruiter/applications/${applicationId}/status`,
        { status }
      );

      setApplicants((previous) =>
        previous.map((applicant) =>
          applicant.id === applicationId
            ? { ...applicant, status }
            : applicant
        )
      );

      if (selectedApplicant?.id === applicationId) {
        setSelectedApplicant((previous) => ({
          ...previous,
          status,
        }));
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update application status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const downloadResume = async (applicationId) => {
    try {
      setDownloadingResume(true);
      setError("");

      const response = await API.get(
        `/recruiter/applications/${applicationId}/resume`,
        { responseType: "blob" }
      );

      const blob = new Blob([response.data], {
        type: "application/pdf",
      });

      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = downloadUrl;
      link.download = "Student_Resume.pdf";

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(downloadUrl);
    } catch (err) {
      setError("Unable to download resume. Please try again.");
    } finally {
      setDownloadingResume(false);
    }
  };

  const getStatusStyle = (status) => {
    if (status === "Shortlisted") {
      return "bg-green-100 text-green-700";
    }

    if (status === "Rejected") {
      return "bg-red-100 text-red-700";
    }

    if (status === "Under Review") {
      return "bg-yellow-100 text-yellow-700";
    }

    return "bg-blue-100 text-blue-700";
  };

  const Detail = ({ label, value }) => (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
        {label}
      </p>
      <p className="mt-1 break-words text-sm font-medium text-slate-700">
        {value !== null && value !== undefined && value !== ""
          ? value
          : "Not provided"}
      </p>
    </div>
  );

  const profile = selectedApplicant?.profileSnapshot;

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8">
          <button
            onClick={() => navigate("/recruiter/dashboard")}
            className="mb-4 flex items-center gap-2 text-sm text-slate-500 hover:text-blue-600"
          >
            <ArrowLeft size={17} />
            Back to Dashboard
          </button>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-slate-800">
                Manage Applicants
              </h1>
              <p className="mt-2 text-slate-500">
                Review applications and manage candidate status.
              </p>
            </div>

            <button
              onClick={() => {
                setLoading(true);
                fetchApplicants();
              }}
              className="flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100"
            >
              <RefreshCw size={17} />
              Refresh
            </button>
          </div>
        </div>

        <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
              <Users size={25} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Total Applicants</p>
              <h2 className="text-2xl font-bold text-slate-800">
                {applicants.length.toString().padStart(2, "0")}
              </h2>
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-5 rounded-xl bg-red-50 p-4 text-red-600">
            {error}
          </div>
        )}

        {loading ? (
          <div className="py-12 text-center text-slate-500">
            Loading applicants...
          </div>
        ) : applicants.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <Users size={42} className="mx-auto mb-4 text-slate-400" />
            <h3 className="text-lg font-semibold text-slate-700">
              No applicants yet
            </h3>
            <p className="mt-2 text-slate-500">
              Applicants will appear here when students apply for your jobs.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {applicants.map((applicant) => (
              <div
                key={applicant.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-lg font-bold text-blue-700">
                      {applicant.student?.name?.charAt(0).toUpperCase() || "S"}
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-slate-800">
                        {applicant.student?.name || "Unknown Student"}
                      </h3>

                      <p className="mt-1 flex items-center gap-2 text-sm text-slate-500">
                        <Mail size={15} />
                        {applicant.student?.email}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(applicant.status)}`}
                  >
                    {applicant.status}
                  </span>
                </div>

                <div className="mt-5 rounded-xl bg-slate-50 p-4">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Applied For
                  </p>

                  <p className="flex items-center gap-2 font-semibold text-slate-700">
                    <BriefcaseBusiness size={17} className="text-blue-600" />
                    {applicant.job?.title || "Job not available"}
                  </p>

                  <p className="mt-2 text-sm text-slate-500">
                    Company: {applicant.job?.company || "Not specified"}
                  </p>

                  <p className="mt-2 text-sm text-slate-500">
                    Applied on:{" "}
                    {applicant.appliedAt
                      ? new Date(applicant.appliedAt).toLocaleDateString()
                      : "Not available"}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    onClick={() => setSelectedApplicant(applicant)}
                    className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                  >
                    <Eye size={16} />
                    View Full Profile
                  </button>

                  <button
                    onClick={() => updateStatus(applicant.id, "Under Review")}
                    disabled={updatingId === applicant.id}
                    className="flex items-center gap-2 rounded-xl bg-yellow-100 px-4 py-2 text-sm font-semibold text-yellow-700 hover:bg-yellow-200 disabled:opacity-50"
                  >
                    <Clock size={16} />
                    Under Review
                  </button>

                  <button
                    onClick={() => updateStatus(applicant.id, "Shortlisted")}
                    disabled={updatingId === applicant.id}
                    className="flex items-center gap-2 rounded-xl bg-green-100 px-4 py-2 text-sm font-semibold text-green-700 hover:bg-green-200 disabled:opacity-50"
                  >
                    <CheckCircle size={16} />
                    Shortlist
                  </button>

                  <button
                    onClick={() => updateStatus(applicant.id, "Rejected")}
                    disabled={updatingId === applicant.id}
                    className="flex items-center gap-2 rounded-xl bg-red-100 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-200 disabled:opacity-50"
                  >
                    <XCircle size={16} />
                    Reject
                  </button>
                </div>

                {updatingId === applicant.id && (
                  <p className="mt-3 text-sm text-blue-600">
                    Updating application status...
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* APPLICANT PROFILE MODAL */}
      {selectedApplicant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="sticky top-0 flex items-center justify-between border-b bg-white p-5">
              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  Applicant Profile
                </h2>
                <p className="text-sm text-slate-500">
                  Application details and academic information
                </p>
              </div>

              <button
                onClick={() => setSelectedApplicant(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={22} />
              </button>
            </div>

            <div className="space-y-7 p-6">
              <div>
                <h3 className="mb-4 text-lg font-bold text-slate-800">
                  Personal Information
                </h3>

                <div className="grid gap-5 sm:grid-cols-2">
                  <Detail label="Full Name" value={selectedApplicant.student?.name} />
                  <Detail label="Email" value={selectedApplicant.student?.email} />
                  <Detail label="Phone" value={profile?.phone} />
                  <Detail label="Address" value={profile?.address} />
                </div>
              </div>

              <div className="border-t pt-6">
                <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-slate-800">
                  <GraduationCap className="text-blue-600" />
                  Academic Information
                </h3>

                <div className="grid gap-5 sm:grid-cols-2">
                  <Detail label="College" value={profile?.collegeName} />
                  <Detail label="Course" value={profile?.course} />
                  <Detail label="Branch" value={profile?.branch} />
                  <Detail label="Current Year" value={profile?.currentYear} />
                  <Detail
                    label="10th Percentage"
                    value={profile?.tenthPercentage != null ? `${profile.tenthPercentage}%` : null}
                  />
                  <Detail
                    label="12th Percentage"
                    value={profile?.twelfthPercentage != null ? `${profile.twelfthPercentage}%` : null}
                  />
                  <Detail label="CGPA" value={profile?.cgpa} />
                  <Detail label="Graduation Year" value={profile?.graduationYear} />
                </div>
              </div>

              <div className="border-t pt-6">
                <h3 className="mb-4 text-lg font-bold text-slate-800">
                  Professional Information
                </h3>

                <div className="space-y-5">
                  <Detail
                    label="Skills"
                    value={Array.isArray(profile?.skills) ? profile.skills.join(", ") : profile?.skills}
                  />
                  <Detail label="Projects" value={profile?.projects} />
                  <Detail
                    label="Internship Experience"
                    value={profile?.internshipExperience}
                  />
                </div>
              </div>

              <div className="border-t pt-6">
                <h3 className="mb-4 text-lg font-bold text-slate-800">
                  Professional Links
                </h3>

                <div className="flex flex-wrap gap-3">
                  {profile?.linkedinUrl && (
                    <a
                      href={profile.linkedinUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-2 rounded-lg bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700"
                    >
                      LinkedIn <ExternalLink size={14} />
                    </a>
                  )}

                  {profile?.githubUrl && (
                    <a
                      href={profile.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-2 rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700"
                    >
                      GitHub <ExternalLink size={14} />
                    </a>
                  )}

                  {profile?.resumeUrl && (
                    <button
                      onClick={() => downloadResume(selectedApplicant.id)}
                      disabled={downloadingResume}
                      className="flex items-center gap-2 rounded-lg bg-green-50 px-4 py-2 text-sm font-semibold text-green-700 hover:bg-green-100 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {downloadingResume ? (
                        <RefreshCw size={15} className="animate-spin" />
                      ) : (
                        <Download size={15} />
                      )}
                      {downloadingResume ? "Downloading..." : "Download Resume"}
                    </button>
                  )}

                  {!profile?.linkedinUrl &&
                    !profile?.githubUrl &&
                    !profile?.resumeUrl && (
                      <p className="text-sm text-slate-500">
                        No professional links or resume provided.
                      </p>
                    )}
                </div>
              </div>

              {!profile && (
                <div className="rounded-xl bg-yellow-50 p-4 text-sm text-yellow-800">
                  This application does not contain a saved profile snapshot.
                  The student may have applied before completing the new profile form.
                </div>
              )}

              <div className="border-t pt-6">
                <h3 className="mb-3 font-bold text-slate-800">
                  Application Status
                </h3>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(selectedApplicant.status)}`}
                >
                  {selectedApplicant.status}
                </span>
              </div>
            </div>

            <div className="sticky bottom-0 flex justify-end border-t bg-white p-5">
              <button
                onClick={() => setSelectedApplicant(null)}
                className="rounded-xl bg-slate-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-700"
              >
                Close Profile
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default RecruiterApplicants;
