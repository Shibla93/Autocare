import { Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import CustomerDashboard from "./pages/CustomerDashboard.tsx";
import ProtectedRoute from "./components/ProtectedRoute.tsx";
import AdminDashboard from "./pages/AdminDashboard.tsx";
import MechanicDashboard from "./pages/MechanicDashboard.tsx";
import AdminMechanics from "./pages/AdminMechanics";
import AdminBookings from "./pages/AdminBookings";
import Bookings from "./pages/Bookings";
import Vehicles from "./pages/Vehicles";
import Register from "./pages/Register";
function App() {

  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route
        path="/customer/dashboard"
        element={
          <ProtectedRoute allowedRoles={["CUSTOMER"]}>
            <CustomerDashboard />
          </ProtectedRoute>
        }
      />
    
    <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute allowedRoles={["SERVICE_CENTER_ADMIN"]}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/mechanic/dashboard"
        element={
          <ProtectedRoute allowedRoles={["MECHANIC"]}>
            <MechanicDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/customer/vehicles"
        element={
          <ProtectedRoute allowedRoles={["CUSTOMER"]}>
            <Vehicles />
          </ProtectedRoute>
        }
      />
            <Route
        path="/customer/bookings"
        element={
          <ProtectedRoute allowedRoles={["CUSTOMER"]}>
            <Bookings />
          </ProtectedRoute>
        }
      />
            <Route
        path="/admin/bookings"
        element={
          <ProtectedRoute allowedRoles={["SERVICE_CENTER_ADMIN"]}>
            <AdminBookings />
          </ProtectedRoute>
        }
      />
            <Route
        path="/admin/mechanics"
        element={
          <ProtectedRoute allowedRoles={["SERVICE_CENTER_ADMIN"]}>
            <AdminMechanics />
          </ProtectedRoute>
        }
      />
    </Routes>
    
    
  );
  
}

export default App;