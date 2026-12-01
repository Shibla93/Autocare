import { useNavigate } from "react-router-dom";
import { useState } from "react";
import type { FormEvent } from "react";
import { isAxiosError } from "axios";
import { loginUser } from "../services/auth.service";
import { useDispatch } from "react-redux";
import { login } from "../redux/slices/authSlice";
import type { AppDispatch } from "../redux/store";
import {
  CarFront,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Wrench,
  CalendarCheck,
  LoaderCircle,
} from "lucide-react";

const Login = () => {

  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  // Validation States
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  // Form Validation
  const validateForm = (): boolean => {
    let isValid = true;

    setEmailError("");
    setPasswordError("");

    const trimmedEmail = email.trim();

    // Email Validation
    if (!trimmedEmail) {
      setEmailError("Email is required");
      isValid = false;

    } else if (/\s/.test(trimmedEmail)) {
      setEmailError("Email must not contain spaces");
      isValid = false;

    } else if (trimmedEmail.length > 254) {
      setEmailError("Email is too long");
      isValid = false;

    } else if (
      !/^[a-zA-Z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-zA-Z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,63}$/.test(trimmedEmail)
    ) {
      setEmailError("Enter a valid email address");
      isValid = false;

    } else if (trimmedEmail.split("@")[0].length > 64) {
      setEmailError("Email username is too long");
      isValid = false;
    }

    // Password Validation
    if (!password.trim()) {
      setPasswordError("Password is required");
      isValid = false;
    }

    return isValid;
  };

  // Login Function
  const handleLogin = async (
    e: FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (loading) return;

    setError("");
    setSuccess("");

    // Check Validation
    if (!validateForm()) {
      return;
    }

    setLoading(true);

    
      try {
  const response = await loginUser({
    email: email.trim().toLowerCase(),
    password,
  });

  dispatch(
    login({
      user: response.data.user,
      token: response.data.token,
    })
  );

  const role=response.data.user.role;
  console.log("Received role:", role);
  switch(role){
    case "CUSTOMER":
      navigate("/customer/dashboard",{replace:true});
      break;

      case "SERVICE_CENTER_ADMIN":
        navigate("/admin/dashboard",{replace:true});
        break;

        case "MECHANIC":
          navigate("/mechanic/dashboard",{replace:true});
          break;

          default:
            setError("Unsupported user role")
  }
 
}
     catch (err) {

      if (isAxiosError(err)) {

        if (err.response?.status === 401) {
          setError("Invalid email or password");

        } else if (err.response?.status === 403) {
          setError("Your account is blocked");

        } else if (!err.response) {
          setError(
            "Unable to connect to the server. Please try again."
          );

        } else {
          setError(
            err.response.data?.message ||
            "Login failed. Please try again."
          );
        }

      } else {
        setError("Something went wrong. Please try again.");
      }

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-white">

      {/* Left Section */}
      <div className="hidden lg:flex flex-col justify-between bg-slate-950 text-white p-12 xl:p-16">

        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-3 rounded-xl">
            <CarFront size={28} />
          </div>

          <h1 className="text-2xl font-bold">
            AutoCare <span className="text-blue-400">Lite</span>
          </h1>
        </div>

        {/* Left Content */}
        <div>

          <div className="inline-flex items-center gap-2 bg-blue-500/10 text-blue-300 px-4 py-2 rounded-full text-sm mb-6">
            <ShieldCheck size={16} />
            Smart Vehicle Service Management
          </div>

          <h2 className="text-5xl font-bold leading-tight">
            Better care.
            <br />
            <span className="text-blue-400">
              Better journeys.
            </span>
          </h2>

          <p className="text-slate-400 mt-6 text-lg max-w-md">
            Your complete solution for vehicle maintenance,
            service bookings and repair management.
          </p>

          <div className="mt-10 space-y-6">

            <div className="flex items-center gap-4">

              <div className="bg-slate-800 p-3 rounded-xl">
                <CalendarCheck className="text-blue-400" />
              </div>

              <div>
                <h3 className="font-semibold">
                  Easy service booking
                </h3>

                <p className="text-sm text-slate-400">
                  Schedule your service effortlessly.
                </p>
              </div>

            </div>

            <div className="flex items-center gap-4">

              <div className="bg-slate-800 p-3 rounded-xl">
                <Wrench className="text-blue-400" />
              </div>

              <div>
                <h3 className="font-semibold">
                  Service tracking
                </h3>

                <p className="text-sm text-slate-400">
                  Stay updated on your vehicle's progress.
                </p>
              </div>

            </div>

          </div>
        </div>

        <p className="text-slate-500 text-sm">
          © 2026 AutoCare Lite. All rights reserved.
        </p>

      </div>

      {/* Right Section */}
      <div className="flex items-center justify-center p-6 sm:p-12">

        <div className="w-full max-w-md">

          {/* Mobile Logo */}
          <div className="flex lg:hidden items-center gap-2 mb-10 text-blue-600">
            <CarFront size={32} />

            <span className="text-2xl font-bold">
              AutoCare Lite
            </span>
          </div>

          {/* Heading */}
          <div className="mb-8">

            <h2 className="text-3xl font-bold text-slate-900">
              Welcome back!
            </h2>

            <p className="text-slate-500 mt-2">
              Enter your credentials to access your account.
            </p>

          </div>

          {/* Backend Error Message */}
          {error && (
            <div
              role="alert"
              className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm"
            >
              {error}
            </div>
          )}

          {/* Success Message */}
          {success && (
            <div
              role="status"
              className="mb-4 p-3 bg-green-50 border border-green-200 text-green-700 rounded-lg text-sm"
            >
              {success}
            </div>
          )}

          {/* Login Form */}
          <form
            className="space-y-5"
            onSubmit={handleLogin}
            noValidate
          >

            {/* Email Field */}
            <div>

              <label
                htmlFor="email"
                className="block text-sm font-semibold text-slate-700 mb-2"
              >
                Email address
              </label>

              <div className="relative">

                <Mail
                  size={20}
                  className="absolute left-3 top-3.5 text-slate-400"
                />

                <input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  autoComplete="email"
                  value={email}
                  disabled={loading}
                  aria-invalid={!!emailError}
                  aria-describedby={
                    emailError ? "email-error" : undefined
                  }
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setEmailError("");
                    setError("");
                    setSuccess("");
                  }}
                  className={`w-full border rounded-lg py-3 pl-11 pr-4 outline-none focus:ring-2 ${
                    emailError
                      ? "border-red-500 focus:ring-red-200"
                      : "border-slate-300 focus:ring-blue-500"
                  }`}
                />

              </div>

              {/* Email Error */}
              {emailError && (
                <p
                  id="email-error"
                  role="alert"
                  className="text-red-500 text-sm mt-1"
                >
                  {emailError}
                </p>
              )}

            </div>

            {/* Password Field */}
            <div>

              <label
                htmlFor="password"
                className="block text-sm font-semibold text-slate-700 mb-2"
              >
                Password
              </label>

              <div className="relative">

                <LockKeyhole
                  size={20}
                  className="absolute left-3 top-3.5 text-slate-400"
                />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  value={password}
                  disabled={loading}
                  aria-invalid={!!passwordError}
                  aria-describedby={
                    passwordError ? "password-error" : undefined
                  }
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setPasswordError("");
                    setError("");
                    setSuccess("");
                  }}
                  className={`w-full border rounded-lg py-3 pl-11 pr-12 outline-none focus:ring-2 ${
                    passwordError
                      ? "border-red-500 focus:ring-red-200"
                      : "border-slate-300 focus:ring-blue-500"
                  }`}
                />

                <button
                  type="button"
                  aria-label={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                  onClick={() =>
                    setShowPassword(!showPassword)
                  }
                  className="absolute right-3 top-3.5 text-slate-400 cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff size={20} />
                  ) : (
                    <Eye size={20} />
                  )}
                </button>

              </div>

              {/* Password Error */}
              {passwordError && (
                <p
                  id="password-error"
                  role="alert"
                  className="text-red-500 text-sm mt-1"
                >
                  {passwordError}
                </p>
              )}

            </div>

            {/* Forgot Password */}
            <div className="flex justify-end">

              <button
                type="button"
                className="text-sm font-medium text-blue-600 hover:underline"
              >
                Forgot password?
              </button>

            </div>

            {/* Login Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3.5 rounded-lg transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >

              {loading ? (
                <>
                  <LoaderCircle
                    size={20}
                    className="animate-spin"
                  />
                  Signing in...
                </>
              ) : (
                <>
                  Sign in
                  <ArrowRight size={19} />
                </>
              )}

            </button>

          </form>

          {/* Registration */}
          <div className="mt-8 border-t border-slate-200 pt-6 text-center">

            <p className="text-sm text-slate-500">
              New to AutoCare Lite?

                            <button
                type="button"
                onClick={() => navigate("/register")}
                className="ml-1 text-blue-600 font-semibold hover:underline cursor-pointer"
              >
                Create an account
              </button>
            </p>

          </div>

          {/* Privacy */}
          <div className="mt-10 flex items-center justify-center gap-2 text-xs text-slate-400">

            <ShieldCheck size={16} />
            Your privacy matters to us.

          </div>

        </div>
      </div>
    </div>
  );
};

export default Login;
