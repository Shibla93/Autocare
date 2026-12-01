import { Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import CustomerDashboard from "./pages/CustomerDashboard.tsx";
import ProtectedRoute from "./components/ProtectedRoute.tsx";
import AdminDashboard from "./pages/AdminDashboard.tsx";
import MechanicDashboard from "./pages/MechanicDashboard.tsx";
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
    </Routes>
  );
  
}

export default App;