
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Building2,
  Globe,
  Mail,
  Phone,
  MapPin,
  BriefcaseBusiness,
  RefreshCw,
} from "lucide-react";
import API from "../services/api";

function CompanyDetails() {
  const { companyId } = useParams();
  const navigate = useNavigate();

  const [company, setCompany] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCompany = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await API.get(`/companies/${companyId}`);

        const companyData = response.data.company || response.data;

        setCompany(companyData);
        setJobs(response.data.jobs || companyData.jobs || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load company details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchCompany();
  }, [companyId]);

  const websiteUrl = company?.website
    ? company.website.startsWith("http")
      ? company.website
      : `https://${company.website}`
    : null;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <p className="text-slate-500">Loading company details...</p>
      </div>
    );
  }

  if (error || !company) {
    return (
      <div className="min-h-screen bg-slate-50 p-6 flex items-center justify-center">
        <div className="max-w-md rounded-2xl bg-white p-8 text-center shadow-sm">
          <Building2 size={42} className="mx-auto mb-4 text-slate-400" />
          <h2 className="text-xl font-bold text-slate-800">
            Company not found
          </h2>
          <p className="mt-2 text-sm text-red-500">
            {error || "This company profile is unavailable."}
          </p>
          <button
            onClick={() => navigate("/")}
            className="mt-5 rounded-xl bg-blue-600 px-5 py-3 text-white font-semibold hover:bg-blue-700"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white px-5 py-4 md:px-10">
        <div className="mx-auto max-w-6xl">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-blue-600"
          >
            <ArrowLeft size={17} />
            Go Back
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl p-5 md:p-10">
        {/* COMPANY HEADER */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {company.bannerUrl ? (
            <img
              src={company.bannerUrl}
              alt={`${company.name} banner`}
              className="h-48 w-full object-cover"
            />
          ) : (
            <div className="h-36 bg-gradient-to-r from-blue-700 to-blue-500" />
          )}

          <div className="flex flex-col gap-5 p-6 md:flex-row md:items-center">
            <div className="-mt-14 flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-blue-50 text-blue-600 shadow-sm">
              {company.logoUrl ? (
                <img
                  src={company.logoUrl}
                  alt={`${company.name} logo`}
                  className="h-full w-full object-contain"
                />
              ) : (
                <Building2 size={36} />
              )}
            </div>

            <div className="flex-1">
              <h1 className="text-2xl font-bold text-slate-800 md:text-3xl">
                {company.name}
              </h1>
              <p className="mt-2 text-sm text-slate-500">
                {company.industry || "Industry not specified"}
                {company.location ? ` · ${company.location}` : ""}
              </p>
            </div>

            {websiteUrl && (
              <a
                href={websiteUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
              >
                <Globe size={17} />
                Visit Website
              </a>
            )}
          </div>
        </section>

        <div className="mt-7 grid gap-6 lg:grid-cols-3">
          {/* ABOUT COMPANY */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
            <h2 className="text-xl font-bold text-slate-800">
              About Company
            </h2>

            <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-slate-600">
              {company.about || "Company description has not been added yet."}
            </p>
          </section>

          {/* COMPANY INFORMATION */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-slate-800">
              Company Information
            </h2>

            <div className="mt-5 space-y-5">
              <div className="flex gap-3">
                <BriefcaseBusiness className="shrink-0 text-blue-600" size={19} />
                <div>
                  <p className="text-xs text-slate-400">Industry</p>
                  <p className="mt-1 text-sm font-medium text-slate-700">
                    {company.industry || "Not specified"}
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <Building2 className="shrink-0 text-blue-600" size={19} />
                <div>
                  <p className="text-xs text-slate-400">Company Size</p>
                  <p className="mt-1 text-sm font-medium text-slate-700">
                    {company.companySize || "Not specified"}
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <MapPin className="shrink-0 text-blue-600" size={19} />
                <div>
                  <p className="text-xs text-slate-400">Location</p>
                  <p className="mt-1 text-sm font-medium text-slate-700">
                    {company.location || "Not specified"}
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <Mail className="shrink-0 text-blue-600" size={19} />
                <div className="min-w-0">
                  <p className="text-xs text-slate-400">Contact Email</p>
                  {company.contactEmail ? (
                    <a
                      href={`mailto:${company.contactEmail}`}
                      className="mt-1 block break-all text-sm font-medium text-blue-600 hover:underline"
                    >
                      {company.contactEmail}
                    </a>
                  ) : (
                    <p className="mt-1 text-sm text-slate-700">Not provided</p>
                  )}
                </div>
              </div>

              <div className="flex gap-3">
                <Phone className="shrink-0 text-blue-600" size={19} />
                <div>
                  <p className="text-xs text-slate-400">Contact Phone</p>
                  {company.contactPhone ? (
                    <a
                      href={`tel:${company.contactPhone}`}
                      className="mt-1 block text-sm font-medium text-blue-600 hover:underline"
                    >
                      {company.contactPhone}
                    </a>
                  ) : (
                    <p className="mt-1 text-sm text-slate-700">Not provided</p>
                  )}
                </div>
              </div>

              <div className="flex gap-3">
                <Globe className="shrink-0 text-blue-600" size={19} />
                <div className="min-w-0">
                  <p className="text-xs text-slate-400">Website</p>
                  {websiteUrl ? (
                    <a
                      href={websiteUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1 block break-all text-sm font-medium text-blue-600 hover:underline"
                    >
                      {company.website}
                    </a>
                  ) : (
                    <p className="mt-1 text-sm text-slate-700">Not provided</p>
                  )}
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* COMPANY JOBS */}
        <section className="mt-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-slate-800">
                Jobs at {company.name}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Explore opportunities posted by this company.
              </p>
            </div>

            <span className="rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700">
              {jobs.length} {jobs.length === 1 ? "Job" : "Jobs"}
            </span>
          </div>

          {jobs.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <BriefcaseBusiness
                size={38}
                className="mx-auto mb-3 text-slate-300"
              />
              <p className="font-semibold text-slate-700">
                No active jobs available
              </p>
              <p className="mt-2 text-sm text-slate-500">
                This company has not posted any jobs yet.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              {jobs.map((job) => (
                <div
                  key={job.id}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <h3 className="text-lg font-bold text-slate-800">
                    {job.title}
                  </h3>

                  <div className="mt-3 flex flex-wrap gap-3 text-sm text-slate-500">
                    {job.location && (
                      <span className="flex items-center gap-1">
                        <MapPin size={15} />
                        {job.location}
                      </span>
                    )}
                    {job.jobType && (
                      <span className="rounded-full bg-blue-50 px-3 py-1 text-blue-700">
                        {job.jobType}
                      </span>
                    )}
                  </div>

                  <p className="mt-4 line-clamp-3 text-sm leading-6 text-slate-500">
                    {job.description || "No job description available."}
                  </p>

                  <p className="mt-4 text-sm font-semibold text-slate-700">
                    Stipend: {job.stipend || "Not specified"}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        <div className="mt-8">
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100"
          >
            <ArrowLeft size={17} />
            Back to Jobs
          </button>
        </div>
      </main>
    </div>
  );
}

export default CompanyDetails;
