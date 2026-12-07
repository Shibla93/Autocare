import { NavLink, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { CarFront, LogOut } from "lucide-react";
import { logout } from "../redux/slices/authSlice";
import type { AppDispatch } from "../redux/store";

const linkClass = ({ isActive }: { isActive: boolean }): string =>
  `px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
    isActive
      ? "bg-blue-50 text-blue-700"
      : "text-slate-600 hover:bg-slate-100"
  }`;

const CustomerNavbar = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  const handleLogout = (): void => {
    dispatch(logout());
    navigate("/", { replace: true });
  };

  return (
    <header className="bg-white border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 text-blue-600">
            <CarFront size={26} />
            <span className="text-lg font-bold text-slate-900">
              AutoCare <span className="text-blue-600">Lite</span>
            </span>
          </div>

          <nav className="flex items-center gap-1">
            <NavLink to="/customer/dashboard" className={linkClass}>
              Dashboard
            </NavLink>
            <NavLink to="/customer/vehicles" className={linkClass}>
              My Vehicles
            </NavLink>
                        <NavLink to="/customer/bookings" className={linkClass}>
              Bookings
            </NavLink>
          </nav>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </header>
  );
};

export default CustomerNavbar;