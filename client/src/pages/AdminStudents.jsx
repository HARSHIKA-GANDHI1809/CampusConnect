
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Search, Users, RefreshCw } from "lucide-react";
import API from "../services/api";
import { Trash2 } from "lucide-react";

function AdminStudents() {
  const navigate = useNavigate();

  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchStudents = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/admin/students");
      setStudents(response.data.students);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to fetch students"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const filteredStudents = students.filter((student) =>
    student.name.toLowerCase().includes(search.toLowerCase()) ||
    student.email.toLowerCase().includes(search.toLowerCase())
  );
  const handleDeleteStudent = async (studentId, studentName) => {
  const confirmed = window.confirm(
    `Are you sure you want to delete ${studentName}? This will also permanently delete their applications and saved jobs.`
  );

  if (!confirmed) return;

  try {
    await API.delete(`/admin/students/${studentId}`);

    setStudents((previousStudents) =>
      previousStudents.filter((student) => student.id !== studentId)
    );

    alert("Student deleted successfully!");

  } catch (err) {
    alert(
      err.response?.data?.message || "Unable to delete student"
    );
  }
};

  return (
    <div className="min-h-screen bg-slate-100">

      {/* Navbar */}
      <nav className="bg-white border-b px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-lg">
            <Users className="text-white" size={23} />
          </div>

          <h1 className="text-xl font-bold text-slate-800">
            Manage Students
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
            All Students
          </h2>

          <p className="text-slate-500 mt-2">
            View and monitor registered CampusConnect students.
          </p>
        </div>

        {/* Search and Count */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 mb-6">

          <div className="flex flex-col md:flex-row justify-between gap-4">

            <div className="relative flex-1">
              <Search
                size={19}
                className="absolute left-3 top-3 text-slate-400"
              />

              <input
                type="text"
                placeholder="Search by student name or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full border border-slate-200 rounded-lg pl-10 pr-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <button
              onClick={fetchStudents}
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
            Total registered students:{" "}
            <span className="font-bold text-blue-600">
              {students.length}
            </span>
          </p>

        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-5">
            {error}
          </div>
        )}

        {/* Students Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b">
                <tr>
                  <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                    Student ID
                  </th>

                  <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                    Name
                  </th>

                  <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                    Email
                  </th>

                  <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                    Registered On
                  </th>
                  <th className="px-6 py-4 text-left">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">

                {loading ? (
                  <tr>
                    <td colSpan="4" className="text-center py-10 text-slate-500">
                      Loading students...
                    </td>
                  </tr>
                ) : filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="text-center py-10 text-slate-500">
                      No students found.
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((student) => (
                    <tr
                      key={student.id}
                      className="hover:bg-slate-50 transition"
                    >
                      <td className="px-6 py-4 text-sm text-slate-600">
                        #{student.id}
                      </td>

                      <td className="px-6 py-4 text-sm font-medium text-slate-800">
                        {student.name}
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-600">
                        {student.email}
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-600">
                        {new Date(student.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4">
                      <button
                     onClick={() =>
                       handleDeleteStudent(student.id, student.name)
                     }
                     className="text-red-600 hover:text-red-800"
                     title="Delete student"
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
          Student passwords and password hashes are never displayed.
        </p>
      </main>
    </div>
  );
}

export default AdminStudents;
