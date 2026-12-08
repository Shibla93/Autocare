import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { ArrowRight, ClipboardList } from "lucide-react";
import AdminNavbar from "../components/AdminNavbar";
import type { RootState } from "../redux/store";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const user = useSelector((state: RootState) => state.auth.user);

  return (
    <div className="min-h-screen bg-slate-50">
      <AdminNavbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="mb-8">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Welcome back{user?.username ? `, ${user.username}` : ""}
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Manage your service center from here
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <button
            type="button"
            onClick={() => navigate("/admin/bookings")}
            className="group flex flex-col items-start gap-4 rounded-2xl border border-slate-200/80 bg-white p-6 text-left shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-violet-200 hover:shadow-lg cursor-pointer"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <ClipboardList className="h-6 w-6" />
            </div>

            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Bookings
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-slate-500">
                Review customer bookings, confirm or reject them.
              </p>
            </div>

            <span className="mt-auto inline-flex items-center gap-1 text-sm font-medium text-violet-600">
              Open
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </span>
          </button>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;