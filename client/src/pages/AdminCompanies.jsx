
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Search,
  Building2,
  Plus,
  Pencil,
  Trash2,
  X,
  RefreshCw,
  Globe,
} from "lucide-react";
import API from "../services/api";

function AdminCompanies() {
  const navigate = useNavigate();

  const [companies, setCompanies] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const emptyForm = {
    name: "",
    about: "",
    website: "",
    contactEmail: "",
    contactPhone: "",
    location: "",
    industry: "",
    companySize: "",
    logoUrl: "",
    bannerUrl: "",
  };

  const [formData, setFormData] = useState(emptyForm);

  const fetchCompanies = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/admin/companies");
      setCompanies(response.data.companies || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to fetch companies"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const openAddForm = () => {
    setEditingId(null);
    setFormData(emptyForm);
    setShowForm(true);
  };

  const openEditForm = (company) => {
    setEditingId(company.id);

    setFormData({
      name: company.name || "",
      about: company.about || "",
      website: company.website || "",
      contactEmail: company.contactEmail || "",
      contactPhone: company.contactPhone || "",
      location: company.location || "",
      industry: company.industry || "",
      companySize: company.companySize || "",
      logoUrl: company.logoUrl || "",
      bannerUrl: company.bannerUrl || "",
    });

    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      if (editingId) {
        await API.patch(
          `/admin/companies/${editingId}`,
          formData
        );
        alert("Company updated successfully!");
      } else {
        await API.post("/admin/companies", formData);
        alert("Company added successfully!");
      }

      setShowForm(false);
      setFormData(emptyForm);
      setEditingId(null);

      await fetchCompanies();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save company"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (company) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${company.name}? Its recruiter and job records will remain, but their company association will be removed.`
    );

    if (!confirmed) return;

    try {
      await API.delete(`/admin/companies/${company.id}`);

      setCompanies((previous) =>
        previous.filter((item) => item.id !== company.id)
      );

      alert("Company deleted successfully!");
    } catch (err) {
      alert(
        err.response?.data?.message || "Unable to delete company"
      );
    }
  };

  const filteredCompanies = companies.filter((company) => {
    const term = search.toLowerCase();

    return (
      company.name?.toLowerCase().includes(term) ||
      company.industry?.toLowerCase().includes(term) ||
      company.location?.toLowerCase().includes(term) ||
      company.contactEmail?.toLowerCase().includes(term)
    );
  });

  return (
    <div className="min-h-screen bg-slate-50 p-5 md:p-8">

      <div className="max-w-7xl mx-auto">

        <button
          onClick={() => navigate("/admin/dashboard")}
          className="flex items-center gap-2 text-slate-600 hover:text-blue-600 mb-6"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">

          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Company Management
            </h1>

            <p className="text-slate-500 mt-1">
              Manage company profiles and contact information.
            </p>
          </div>

          <button
            onClick={openAddForm}
            className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl"
          >
            <Plus size={18} />
            Add Company
          </button>

        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 mb-6">

          <div className="flex flex-col sm:flex-row justify-between gap-4">

            <div className="relative flex-1">

              <Search
                className="absolute left-3 top-3 text-slate-400"
                size={18}
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search company, industry, location..."
                className="w-full border border-slate-200 rounded-xl pl-10 pr-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
              />

            </div>

            <button
              onClick={fetchCompanies}
              disabled={loading}
              className="flex items-center justify-center gap-2 border border-slate-200 px-4 py-3 rounded-xl hover:bg-slate-50 disabled:opacity-60"
            >
              <RefreshCw
                size={17}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>

          </div>

          <div className="mt-5 text-sm text-slate-500">
            Total Companies:{" "}
            <span className="font-bold text-slate-800">
              {companies.length}
            </span>
          </div>

        </div>

        {error && (
          <div className="bg-red-50 text-red-600 border border-red-200 rounded-xl p-4 mb-5">
            {error}
          </div>
        )}

        {showForm && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-7">

            <div className="flex items-center justify-between mb-6">

              <h2 className="text-xl font-bold text-slate-800">
                {editingId ? "Edit Company" : "Add New Company"}
              </h2>

              <button
                onClick={() => setShowForm(false)}
                className="text-slate-500 hover:text-red-500"
              >
                <X size={22} />
              </button>

            </div>

            <form onSubmit={handleSubmit} className="space-y-5">

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                {[
                  ["name", "Company Name", true],
                  ["industry", "Industry"],
                  ["website", "Website"],
                  ["contactEmail", "Contact Email"],
                  ["contactPhone", "Contact Phone"],
                  ["location", "Location"],
                  ["companySize", "Company Size"],
                  ["logoUrl", "Logo Image URL"],
                  ["bannerUrl", "Banner Image URL"],
                ].map(([name, label, required]) => (
                  <div key={name}>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      {label}
                      {required && " *"}
                    </label>

                    <input
                      name={name}
                      type={
                        name === "contactEmail"
                          ? "email"
                          : name === "website" ||
                            name === "logoUrl" ||
                            name === "bannerUrl"
                            ? "url"
                            : "text"
                      }
                      value={formData[name]}
                      onChange={handleChange}
                      required={Boolean(required)}
                      placeholder={`Enter ${label.toLowerCase()}`}
                      className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                ))}

              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  About Company
                </label>

                <textarea
                  name="about"
                  value={formData.about}
                  onChange={handleChange}
                  rows="4"
                  placeholder="Write about the company..."
                  className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex gap-3">

                <button
                  type="submit"
                  disabled={saving}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium disabled:opacity-60"
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Update Company"
                      : "Save Company"}
                </button>

                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="border border-slate-300 px-6 py-3 rounded-lg"
                >
                  Cancel
                </button>

              </div>

            </form>

          </div>
        )}

        {loading ? (
          <div className="text-center py-16 text-slate-500">
            Loading companies...
          </div>
        ) : filteredCompanies.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">

            <Building2
              size={42}
              className="mx-auto text-slate-300 mb-4"
            />

            <h3 className="font-semibold text-slate-700">
              No companies found
            </h3>

            <p className="text-slate-500 text-sm mt-2">
              Add your first company to get started.
            </p>

          </div>
        ) : (

          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-x-auto">

            <table className="w-full text-left min-w-[950px]">

              <thead className="bg-slate-50 text-slate-600 text-sm">
                <tr>
                  <th className="px-6 py-4">Company</th>
                  <th className="px-6 py-4">Industry</th>
                  <th className="px-6 py-4">Location</th>
                  <th className="px-6 py-4">Contact Email</th>
                  <th className="px-6 py-4">Website</th>
                  <th className="px-6 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">

                {filteredCompanies.map((company) => (
                  <tr key={company.id} className="hover:bg-slate-50">

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">

                        <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center overflow-hidden">
                          {company.logoUrl ? (
                            <img
                              src={company.logoUrl}
                              alt=""
                              className="w-full h-full object-contain"
                            />
                          ) : (
                            <Building2 className="text-blue-600" />
                          )}
                        </div>

                        <span className="font-semibold text-slate-800">
                          {company.name}
                        </span>

                      </div>
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {company.industry || "—"}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {company.location || "—"}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {company.contactEmail || "—"}
                    </td>

                    <td className="px-6 py-4">
                      {company.website ? (
                        <a
                          href={company.website}
                          target="_blank"
                          rel="noreferrer"
                          className="text-blue-600 hover:underline flex items-center gap-1"
                        >
                          <Globe size={15} />
                          Visit
                        </a>
                      ) : "—"}
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex gap-2">

                        <button
                          onClick={() => openEditForm(company)}
                          title="Edit Company"
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          onClick={() => handleDelete(company)}
                          title="Delete Company"
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                        >
                          <Trash2 size={17} />
                        </button>

                      </div>
                    </td>

                  </tr>
                ))}

              </tbody>

            </table>

          </div>
        )}

      </div>
    </div>
  );
}

export default AdminCompanies;
