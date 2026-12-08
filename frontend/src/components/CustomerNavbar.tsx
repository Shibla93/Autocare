import { NavLink, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  CarFront,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Wrench,
} from "lucide-react";
import { logout } from "../redux/slices/authSlice";
import type { AppDispatch, RootState } from "../redux/store";

const linkClass = ({ isActive }: { isActive: boolean }): string =>
  `relative flex items-center gap-2 px-3 py-5 text-sm font-medium transition-colors cursor-pointer ${
    isActive
      ? "text-white after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full after:bg-amber-400"
      : "text-slate-400 hover:text-white"
  }`;

const CustomerNavbar = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const user = useSelector((state: RootState) => state.auth.user);

  const initial = user?.username?.charAt(0).toUpperCase() ?? "C";

  const handleLogout = (): void => {
    dispatch(logout());
    navigate("/", { replace: true });
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-900">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        {/* Left: logo + links */}
        <div className="flex items-center gap-4 sm:gap-8">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-400 text-slate-900">
              <CarFront size={20} />
            </div>
            <div className="hidden leading-tight sm:block">
              <p className="text-sm font-semibold text-white">AutoCare Lite</p>
              <p className="text-[11px] uppercase tracking-wider text-slate-400">
                Customer Portal
              </p>
            </div>
          </div>

          <nav className="flex items-center">
            <NavLink to="/customer/dashboard" className={linkClass}>
              <LayoutDashboard size={17} />
              <span className="hidden sm:inline">Dashboard</span>
            </NavLink>
            <NavLink to="/customer/vehicles" className={linkClass}>
              <Wrench size={17} />
              <span className="hidden sm:inline">My Vehicles</span>
            </NavLink>
            <NavLink to="/customer/bookings" className={linkClass}>
              <ClipboardList size={17} />
              <span className="hidden sm:inline">Bookings</span>
            </NavLink>
          </nav>
        </div>

        {/* Right: user + logout */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-500 text-sm font-semibold text-white ring-2 ring-slate-700">
              {initial}
            </div>
            <div className="hidden leading-tight md:block">
              <p className="text-sm font-medium text-white">
                {user?.username ?? "Customer"}
              </p>
              <p className="text-[11px] text-amber-300">Customer</p>
            </div>
          </div>

          <div className="h-6 w-px bg-slate-700" />

          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white cursor-pointer"
          >
            <LogOut size={17} />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default CustomerNavbar;