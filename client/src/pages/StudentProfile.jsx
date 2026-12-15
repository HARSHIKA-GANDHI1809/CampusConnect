
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  UserRound,
  GraduationCap,
  BriefcaseBusiness,
  FileText,
  Save,
  ArrowLeft,
  LoaderCircle,
} from "lucide-react";
import API from "../services/api";

const initialForm = {
  phone: "",
  address: "",
  collegeName: "",
  course: "",
  branch: "",
  currentYear: "",
  tenthPercentage: "",
  twelfthPercentage: "",
  cgpa: "",
  graduationYear: "",
  skills: "",
  projects: "",
  internshipExperience: "",
  linkedinUrl: "",
  githubUrl: "",
  resumeUrl: "",
};

function StudentProfile() {
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [resumeFile, setResumeFile] = useState(null);
  const [uploadingResume, setUploadingResume] = useState(false);

  // Fetch existing student profile
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await API.get("/student/profile");

        if (response.data.profile) {
          const profile = response.data.profile;

          setForm({
            ...initialForm,
            ...profile,
            tenthPercentage: profile.tenthPercentage ?? "",
            twelfthPercentage: profile.twelfthPercentage ?? "",
            cgpa: profile.cgpa ?? "",
            graduationYear: profile.graduationYear ?? "",
            skills: Array.isArray(profile.skills)
              ? profile.skills.join(", ")
              : "",
          });
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load profile."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  // Handle normal form changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Save student profile
  const handleSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const payload = {
        ...form,

        tenthPercentage:
          form.tenthPercentage === ""
            ? null
            : Number(form.tenthPercentage),

        twelfthPercentage:
          form.twelfthPercentage === ""
            ? null
            : Number(form.twelfthPercentage),

        cgpa:
          form.cgpa === ""
            ? null
            : Number(form.cgpa),

        graduationYear:
          form.graduationYear === ""
            ? null
            : Number(form.graduationYear),

        skills: form.skills
          .split(",")
          .map((skill) => skill.trim())
          .filter(Boolean),
      };

      await API.put("/student/profile", payload);

      setMessage("Profile saved successfully!");
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save profile. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // Handle resume selection
  const handleFileChange = (e) => {
    const selectedFile = e.target.files?.[0] || null;

    setMessage("");
    setError("");

    if (!selectedFile) {
      setResumeFile(null);
      return;
    }

    if (
      selectedFile.type !== "application/pdf" ||
      !selectedFile.name.toLowerCase().endsWith(".pdf")
    ) {
      setResumeFile(null);
      e.target.value = "";
      setError("Please select a valid PDF file.");
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setResumeFile(null);
      e.target.value = "";
      setError("Resume must be smaller than 5 MB.");
      return;
    }

    setResumeFile(selectedFile);

    console.log("Selected resume:", selectedFile.name);
  };

  // Upload resume
  const handleResumeUpload = async () => {
    console.log("Resume state:", resumeFile);

    if (!resumeFile) {
      setError("Please select a PDF resume first.");
      return;
    }

    const formData = new FormData();
    formData.append("resume", resumeFile);

    try {
      setUploadingResume(true);
      setError("");
      setMessage("");

     const response = await API.post(
      "/student/resume/upload",
     formData
     );

      setForm((prev) => ({
        ...prev,
        resumeUrl: response.data.resumeUrl,
      }));

      setResumeFile(null);

      setMessage("Resume uploaded successfully!");
    } catch (err) {
      console.error("Resume upload error:", err);

      setError(
        err.response?.data?.message ||
          "Resume upload failed. Please try again."
      );
    } finally {
      setUploadingResume(false);
    }
  };

  const inputClass =
    "w-full border border-slate-200 rounded-lg px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition";

  const labelClass =
    "block text-sm font-medium text-slate-700 mb-2";

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <LoaderCircle
          className="animate-spin text-blue-600"
          size={32}
        />
        <span className="ml-3 text-slate-600">
          Loading profile...
        </span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-100"
          >
            <ArrowLeft size={20} />
          </button>

          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-800">
              Student Academic Profile
            </h1>

            <p className="text-slate-500 text-sm mt-1">
              Complete your profile to make job applications easier.
            </p>
          </div>
        </div>

        {/* Success Message */}
        {message && (
          <div className="mb-5 p-4 rounded-lg bg-green-50 text-green-700 border border-green-200">
            {message}
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-5 p-4 rounded-lg bg-red-50 text-red-700 border border-red-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">

          {/* Personal Information */}
          <section className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                <UserRound size={22} />
              </div>

              <div>
                <h2 className="font-bold text-lg text-slate-800">
                  Personal Information
                </h2>

                <p className="text-sm text-slate-500">
                  Your contact and college details
                </p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-5">
              <div>
                <label className={labelClass}>
                  Phone Number
                </label>

                <input
                  className={inputClass}
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="Enter phone number"
                />
              </div>

              <div>
                <label className={labelClass}>
                  College Name
                </label>

                <input
                  className={inputClass}
                  name="collegeName"
                  value={form.collegeName}
                  onChange={handleChange}
                  placeholder="Enter college name"
                />
              </div>

              <div className="md:col-span-2">
                <label className={labelClass}>
                  Address
                </label>

                <textarea
                  className={inputClass}
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  rows="2"
                  placeholder="Enter your address"
                />
              </div>
            </div>
          </section>

          {/* Academic Information */}
          <section className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
                <GraduationCap size={22} />
              </div>

              <div>
                <h2 className="font-bold text-lg text-slate-800">
                  Academic Information
                </h2>

                <p className="text-sm text-slate-500">
                  Your education and academic performance
                </p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-5">
              <div>
                <label className={labelClass}>
                  Course
                </label>

                <input
                  className={inputClass}
                  name="course"
                  value={form.course}
                  onChange={handleChange}
                  placeholder="e.g. B.Tech"
                />
              </div>

              <div>
                <label className={labelClass}>
                  Branch / Specialization
                </label>

                <input
                  className={inputClass}
                  name="branch"
                  value={form.branch}
                  onChange={handleChange}
                  placeholder="e.g. Computer Science"
                />
              </div>

              <div>
                <label className={labelClass}>
                  Current Year
                </label>

                <select
                  className={inputClass}
                  name="currentYear"
                  value={form.currentYear}
                  onChange={handleChange}
                >
                  <option value="">Select current year</option>
                  <option value="1st Year">1st Year</option>
                  <option value="2nd Year">2nd Year</option>
                  <option value="3rd Year">3rd Year</option>
                  <option value="4th Year">4th Year</option>
                  <option value="Graduated">Graduated</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>
                  Graduation Year
                </label>

                <input
                  className={inputClass}
                  type="number"
                  min="2000"
                  max="2100"
                  name="graduationYear"
                  value={form.graduationYear}
                  onChange={handleChange}
                  placeholder="e.g. 2027"
                />
              </div>

              <div>
                <label className={labelClass}>
                  10th Percentage
                </label>

                <input
                  className={inputClass}
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  name="tenthPercentage"
                  value={form.tenthPercentage}
                  onChange={handleChange}
                  placeholder="e.g. 90.5"
                />
              </div>

              <div>
                <label className={labelClass}>
                  12th Percentage
                </label>

                <input
                  className={inputClass}
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  name="twelfthPercentage"
                  value={form.twelfthPercentage}
                  onChange={handleChange}
                  placeholder="e.g. 88.5"
                />
              </div>

              <div>
                <label className={labelClass}>
                  Current CGPA
                </label>

                <input
                  className={inputClass}
                  type="number"
                  min="0"
                  max="10"
                  step="0.01"
                  name="cgpa"
                  value={form.cgpa}
                  onChange={handleChange}
                  placeholder="e.g. 8.5"
                />
              </div>
            </div>
          </section>

          {/* Professional Information */}
          <section className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
                <BriefcaseBusiness size={22} />
              </div>

              <div>
                <h2 className="font-bold text-lg text-slate-800">
                  Professional Information
                </h2>

                <p className="text-sm text-slate-500">
                  Your skills, projects and experience
                </p>
              </div>
            </div>

            <div className="space-y-5">
              <div>
                <label className={labelClass}>
                  Skills (separate with commas)
                </label>

                <input
                  className={inputClass}
                  name="skills"
                  value={form.skills}
                  onChange={handleChange}
                  placeholder="React, JavaScript, Node.js, SQL"
                />
              </div>

              <div>
                <label className={labelClass}>
                  Projects
                </label>

                <textarea
                  className={inputClass}
                  name="projects"
                  value={form.projects}
                  onChange={handleChange}
                  rows="3"
                  placeholder="Describe your projects..."
                />
              </div>

              <div>
                <label className={labelClass}>
                  Internship / Work Experience
                </label>

                <textarea
                  className={inputClass}
                  name="internshipExperience"
                  value={form.internshipExperience}
                  onChange={handleChange}
                  rows="3"
                  placeholder="Describe your experience (if any)..."
                />
              </div>
            </div>
          </section>

          {/* Links and Resume */}
          <section className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-green-50 text-green-600 rounded-xl">
                <FileText size={22} />
              </div>

              <div>
                <h2 className="font-bold text-lg text-slate-800">
                  Links and Resume
                </h2>

                <p className="text-sm text-slate-500">
                  Add your professional profiles and resume
                </p>
              </div>
            </div>

            <div className="space-y-5">
              <div>
                <label className={labelClass}>
                  <span className="inline mr-2 font-bold">in</span>
                  LinkedIn URL
                </label>

                <input
                  className={inputClass}
                  type="url"
                  name="linkedinUrl"
                  value={form.linkedinUrl}
                  onChange={handleChange}
                  placeholder="https://linkedin.com/in/your-profile"
                />
              </div>

              <div>
                <label className={labelClass}>
                  <span className="inline mr-2 font-bold">GH</span>
                  GitHub URL
                </label>

                <input
                  className={inputClass}
                  type="url"
                  name="githubUrl"
                  value={form.githubUrl}
                  onChange={handleChange}
                  placeholder="https://github.com/your-username"
                />
              </div>

              {/* Resume Upload */}
              <div>
                <label className={labelClass}>
                  Upload Resume (PDF, max 5 MB)
                </label>

                <input
                  type="file"
                  accept=".pdf,application/pdf"
                  className={inputClass}
                  onChange={handleFileChange}
                />

                {resumeFile && (
                  <p className="text-sm text-blue-600 mt-2">
                    Selected file: {resumeFile.name}
                  </p>
                )}

                <button
                  type="button"
                  onClick={handleResumeUpload}
                  disabled={!resumeFile || uploadingResume}
                  className="mt-3 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg disabled:opacity-50"
                >
                  {uploadingResume
                    ? "Uploading..."
                    : "Upload Resume"}
                </button>

                {form.resumeUrl && (
                  <p className="text-sm text-green-600 mt-3">
                    Resume uploaded: {form.resumeUrl}
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* Save Profile Button */}
          <div className="flex justify-end pb-8">
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold px-8 py-3 rounded-xl transition"
            >
              {saving ? (
                <LoaderCircle
                  className="animate-spin"
                  size={19}
                />
              ) : (
                <Save size={19} />
              )}

              {saving ? "Saving..." : "Save Profile"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default StudentProfile;
