import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { logout } from "../redux/slices/authSlice";
import type { AppDispatch } from "../redux/store";

const CustomerDashboard = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate("/", { replace: true });
  };

  return (
    <div className="min-h-screen bg-slate-100 p-8">
      <h1 className="text-3xl font-bold text-slate-900">
        Customer Dashboard
      </h1>

      <p className="mt-2 text-slate-600">
        Welcome to AutoCare Lite
      </p>
            <button
        onClick={() => navigate("/customer/vehicles")}
        className="mt-6 mr-3 bg-blue-600 text-white px-5 py-2 rounded-lg cursor-pointer"
      >
        My Vehicles
      </button>

      <button
        onClick={handleLogout}
        className="mt-6 bg-red-600 text-white px-5 py-2 rounded-lg cursor-pointer"
      >
        Logout
      </button>
    </div>
  );
};

export default CustomerDashboard;