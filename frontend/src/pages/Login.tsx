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
      !/^[a-zA-Z0-9!#$%&'*+/=?^`{|}~-]+(?:\.[a-zA-Z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,63}$/.test(
        trimmedEmail
      )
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
  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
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

      const role = response.data.user.role;
      console.log("Received role:", role);
      switch (role) {
        case "CUSTOMER":
          navigate("/customer/dashboard", { replace: true });
          break;

        case "SERVICE_CENTER_ADMIN":
          navigate("/admin/dashboard", { replace: true });
          break;

        case "MECHANIC":
          navigate("/mechanic/dashboard", { replace: true });
          break;

        default:
          setError("Unsupported user role");
      }
    } catch (err) {
      if (isAxiosError(err)) {
        if (err.response?.status === 401) {
          setError("Invalid email or password");
        } else if (err.response?.status === 403) {
          setError("Your account is blocked");
        } else if (!err.response) {
          setError("Unable to connect to the server. Please try again.");
        } else {
          setError(
            err.response.data?.message || "Login failed. Please try again."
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
    <div className="min-h-screen grid lg:grid-cols-2 bg-slate-50">
      {/* Left Section */}
      <div className="hidden lg:flex flex-col justify-between bg-slate-950 text-white p-12 xl:p-16">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-600 shadow-lg shadow-violet-500/20">
            <CarFront size={24} />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">
            AutoCare <span className="text-violet-400">Lite</span>
          </h1>
        </div>

        {/* Left Content */}
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-violet-500/10 px-4 py-1.5 text-sm font-medium text-violet-300 mb-8">
            <ShieldCheck size={15} />
            Smart Vehicle Service Management
          </div>

          <h2 className="text-4xl xl:text-5xl font-bold leading-tight tracking-tight">
            Better care.
            <br />
            <span className="text-violet-400">Better journeys.</span>
          </h2>

          <p className="mt-6 max-w-md text-base leading-relaxed text-slate-400">
            Your complete solution for vehicle maintenance, service bookings and
            repair management.
          </p>

          <div className="mt-12 space-y-5">
            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-800/80 text-violet-400">
                <CalendarCheck size={20} />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">
                  Easy service booking
                </h3>
                <p className="mt-0.5 text-sm text-slate-400">
                  Schedule your service effortlessly.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-800/80 text-violet-400">
                <Wrench size={20} />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">
                  Service tracking
                </h3>
                <p className="mt-0.5 text-sm text-slate-400">
                  Stay updated on your vehicle's progress.
                </p>
              </div>
            </div>
          </div>
        </div>

        <p className="text-sm text-slate-500">
          © 2026 AutoCare Lite. All rights reserved.
        </p>
      </div>

      {/* Right Section */}
      <div className="flex items-center justify-center p-6 sm:p-10 lg:p-12">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="mb-10 flex items-center gap-2.5 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 text-white">
              <CarFront size={22} />
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-900">
              AutoCare Lite
            </span>
          </div>

          {/* Heading */}
          <div className="mb-8">
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              Welcome back
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Enter your credentials to access your account.
            </p>
          </div>

          {/* Backend Error Message */}
          {error && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
            >
              {error}
            </div>
          )}

          {/* Success Message */}
          {success && (
            <div
              role="status"
              className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
            >
              {success}
            </div>
          )}

          {/* Login Form */}
          <form className="space-y-5" onSubmit={handleLogin} noValidate>
            {/* Email Field */}
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Email address
              </label>

              <div className="relative">
                <Mail
                  size={18}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  autoComplete="email"
                  value={email}
                  disabled={loading}
                  aria-invalid={!!emailError}
                  aria-describedby={emailError ? "email-error" : undefined}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setEmailError("");
                    setError("");
                    setSuccess("");
                  }}
                  className={`w-full rounded-xl border bg-white py-3 pl-11 pr-4 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition-colors focus:ring-2 disabled:opacity-60 ${
                    emailError
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                      : "border-slate-200 focus:border-violet-500 focus:ring-violet-500/20"
                  }`}
                />
              </div>

              {emailError && (
                <p
                  id="email-error"
                  role="alert"
                  className="mt-1.5 text-sm text-red-600"
                >
                  {emailError}
                </p>
              )}
            </div>

            {/* Password Field */}
            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Password
              </label>

              <div className="relative">
                <LockKeyhole
                  size={18}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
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
                  className={`w-full rounded-xl border bg-white py-3 pl-11 pr-12 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition-colors focus:ring-2 disabled:opacity-60 ${
                    passwordError
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                      : "border-slate-200 focus:border-violet-500 focus:ring-violet-500/20"
                  }`}
                />

                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 transition-colors hover:text-slate-600 cursor-pointer"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              {passwordError && (
                <p
                  id="password-error"
                  role="alert"
                  className="mt-1.5 text-sm text-red-600"
                >
                  {passwordError}
                </p>
              )}
            </div>

            {/* Forgot Password */}
            <div className="flex justify-end">
              <button
                type="button"
                className="text-sm font-medium text-violet-600 transition-colors hover:text-violet-700 hover:underline cursor-pointer"
              >
                Forgot password?
              </button>
            </div>

            {/* Login Button */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 py-3.5 text-sm font-medium text-white shadow-sm shadow-violet-200 transition-all hover:bg-violet-700 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-violet-500/30 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none"
            >
              {loading ? (
                <>
                  <LoaderCircle size={18} className="animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign in
                  <ArrowRight size={18} />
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
                className="ml-1.5 font-medium text-violet-600 transition-colors hover:text-violet-700 hover:underline cursor-pointer"
              >
                Create an account
              </button>
            </p>
          </div>

          {/* Privacy */}
          <div className="mt-10 flex items-center justify-center gap-2 text-xs text-slate-400">
            <ShieldCheck size={14} />
            Your privacy matters to us.
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;