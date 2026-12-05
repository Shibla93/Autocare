import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { logout } from "../redux/slices/authSlice";
import type { AppDispatch } from "../redux/store";
import { Car, LogOut, Sparkles } from "lucide-react";

const CustomerDashboard = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate("/", { replace: true });
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        {/* Header */}
        <div className="mb-12 text-center sm:text-left">
          <div className="inline-flex items-center gap-2 rounded-full bg-violet-50 px-3 py-1 text-xs font-medium text-violet-700 mb-4">
            <Sparkles className="h-3.5 w-3.5" />
            AutoCare Lite
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
            Customer Dashboard
          </h1>
          <p className="mt-2 text-base text-slate-500">
            Welcome back. Manage your vehicles and account.
          </p>
        </div>

        {/* Action Cards */}
        <div className="grid gap-5 sm:grid-cols-2">
          {/* My Vehicles */}
          <button
            onClick={() => navigate("/customer/vehicles")}
            className="group relative flex flex-col items-start gap-4 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-6 text-left shadow-sm transition-all duration-300 hover:border-violet-200 hover:shadow-lg hover:shadow-violet-100/50 cursor-pointer"
          >
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-violet-500 to-purple-500 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
            
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-50 text-violet-600 transition-colors duration-300 group-hover:bg-violet-100">
              <Car className="h-6 w-6" />
            </div>

            <div>
              <h2 className="text-base font-semibold text-slate-900">
                My Vehicles
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-slate-500">
                View, add and manage all your registered vehicles in one place.
              </p>
            </div>

            <span className="mt-auto text-sm font-medium text-violet-600 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
              Open →
            </span>
          </button>

          {/* Logout */}
          <button
            onClick={handleLogout}
            className="group relative flex flex-col items-start gap-4 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-6 text-left shadow-sm transition-all duration-300 hover:border-red-200 hover:shadow-lg hover:shadow-red-50 cursor-pointer"
          >
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-red-400 to-rose-500 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600 transition-colors duration-300 group-hover:bg-red-100">
              <LogOut className="h-6 w-6" />
            </div>

            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Logout
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-slate-500">
                Securely sign out of your AutoCare Lite account.
              </p>
            </div>

            <span className="mt-auto text-sm font-medium text-red-600 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
              Sign out →
            </span>
          </button>
        </div>
      </main>
    </div>
  );
};

export default CustomerDashboard;