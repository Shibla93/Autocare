import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { isAxiosError } from "axios";
import {
  CarFront,
  ShieldCheck,
  User,
  Mail,
  Phone,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  LoaderCircle,
} from "lucide-react";
import { registerUser } from "../services/auth.service";

interface FieldErrors {
  username?: string;
  email?: string;
  mobilenumber?: string;
  password?: string;
  confirmPassword?: string;
}

const inputClass = (hasError: boolean, rightPadding = "pr-4"): string =>
  `w-full border rounded-lg py-3 pl-11 ${rightPadding} outline-none focus:ring-2 ${
    hasError
      ? "border-red-500 focus:ring-red-200"
      : "border-slate-300 focus:ring-blue-500"
  }`;

const Register = () => {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [mobilenumber, setMobilenumber] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [errors, setErrors] = useState<FieldErrors>({});
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  // Clear one field's error when user types again
  const clearFieldError = (field: keyof FieldErrors): void => {
    setErrors((prev) => ({ ...prev, [field]: undefined }));
    setError("");
  };

  const validateForm = (): boolean => {
    const newErrors: FieldErrors = {};
    const trimmedUsername = username.trim();
    const trimmedEmail = email.trim();
    const trimmedMobile = mobilenumber.trim();

    // Username
    if (!trimmedUsername) {
      newErrors.username = "Username is required";
    } else if (trimmedUsername.length < 3) {
      newErrors.username = "Username must be at least 3 characters";
    } else if (trimmedUsername.length > 30) {
      newErrors.username = "Username must not exceed 30 characters";
    }

    // Email
    if (!trimmedEmail) {
      newErrors.email = "Email is required";
    } else if (
      !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(trimmedEmail)
    ) {
      newErrors.email = "Enter a valid email address";
    }

    // Mobile number (10 digits)
    if (!trimmedMobile) {
      newErrors.mobilenumber = "Mobile number is required";
    } else if (!/^\d{10}$/.test(trimmedMobile)) {
      newErrors.mobilenumber = "Enter a valid 10-digit mobile number";
    }

    // Password
    if (!password) {
      newErrors.password = "Password is required";
    } else if (
      password.length < 8 ||
      !/[A-Z]/.test(password) ||
      !/[a-z]/.test(password) ||
      !/\d/.test(password) ||
      !/[^A-Za-z0-9]/.test(password)
    ) {
      newErrors.password = "Password does not meet the rules below";
    }

    // Confirm password
    if (!confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async (
    e: FormEvent<HTMLFormElement>
  ): Promise<void> => {
    e.preventDefault();

    if (loading) return;

    setError("");
    setSuccess("");

    if (!validateForm()) return;

    setLoading(true);

    try {
      await registerUser({
        username: username.trim(),
        email: email.trim().toLowerCase(),
        password,
        mobilenumber: mobilenumber.trim(),
      });

      setSuccess("Registration successful! Redirecting to login...");

      setTimeout(() => {
        navigate("/", { replace: true });
      }, 1500);
    } catch (err) {
      if (isAxiosError(err)) {
        if (err.response?.status === 409) {
          setError("Email already registered");
        } else if (!err.response) {
          setError("Unable to connect to the server. Please try again.");
        } else {
          setError(
            err.response.data?.message ||
              "Registration failed. Please try again."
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
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-3 rounded-xl">
            <CarFront size={28} />
          </div>
          <h1 className="text-2xl font-bold">
            AutoCare <span className="text-blue-400">Lite</span>
          </h1>
        </div>

        <div>
          <div className="inline-flex items-center gap-2 bg-blue-500/10 text-blue-300 px-4 py-2 rounded-full text-sm mb-6">
            <ShieldCheck size={16} />
            Smart Vehicle Service Management
          </div>

          <h2 className="text-5xl font-bold leading-tight">
            Join us today.
            <br />
            <span className="text-blue-400">Care for your car.</span>
          </h2>

          <p className="text-slate-400 mt-6 text-lg max-w-md">
            Create your account to book services and track
            your vehicle's progress.
          </p>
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
            <span className="text-2xl font-bold">AutoCare Lite</span>
          </div>

          {/* Heading */}
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-slate-900">
              Create your account
            </h2>
            <p className="text-slate-500 mt-2">
              Enter your details to get started.
            </p>
          </div>

          {/* Backend Error */}
          {error && (
            <div
              role="alert"
              className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm"
            >
              {error}
            </div>
          )}

          {/* Success */}
          {success && (
            <div
              role="status"
              className="mb-4 p-3 bg-green-50 border border-green-200 text-green-700 rounded-lg text-sm"
            >
              {success}
            </div>
          )}

          <form className="space-y-5" onSubmit={handleRegister} noValidate>

            {/* Username */}
            <div>
              <label
                htmlFor="username"
                className="block text-sm font-semibold text-slate-700 mb-2"
              >
                Username
              </label>
              <div className="relative">
                <User
                  size={20}
                  className="absolute left-3 top-3.5 text-slate-400"
                />
                <input
                  id="username"
                  type="text"
                  placeholder="Enter your username"
                  autoComplete="username"
                  value={username}
                  disabled={loading}
                  aria-invalid={!!errors.username}
                  aria-describedby={errors.username ? "username-error" : undefined}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    clearFieldError("username");
                  }}
                  className={inputClass(!!errors.username)}
                />
              </div>
              {errors.username && (
                <p id="username-error" role="alert" className="text-red-500 text-sm mt-1">
                  {errors.username}
                </p>
              )}
            </div>

            {/* Email */}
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
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? "email-error" : undefined}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    clearFieldError("email");
                  }}
                  className={inputClass(!!errors.email)}
                />
              </div>
              {errors.email && (
                <p id="email-error" role="alert" className="text-red-500 text-sm mt-1">
                  {errors.email}
                </p>
              )}
            </div>

            {/* Mobile Number */}
            <div>
              <label
                htmlFor="mobilenumber"
                className="block text-sm font-semibold text-slate-700 mb-2"
              >
                Mobile number
              </label>
              <div className="relative">
                <Phone
                  size={20}
                  className="absolute left-3 top-3.5 text-slate-400"
                />
                <input
                  id="mobilenumber"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  placeholder="Enter your mobile number"
                  autoComplete="tel"
                  value={mobilenumber}
                  disabled={loading}
                  aria-invalid={!!errors.mobilenumber}
                  aria-describedby={errors.mobilenumber ? "mobilenumber-error" : undefined}
                  onChange={(e) => {
                    setMobilenumber(e.target.value.replace(/\D/g, ""));
                    clearFieldError("mobilenumber");
                  }}
                  className={inputClass(!!errors.mobilenumber)}
                />
              </div>
              {errors.mobilenumber && (
                <p id="mobilenumber-error" role="alert" className="text-red-500 text-sm mt-1">
                  {errors.mobilenumber}
                </p>
              )}
            </div>

            {/* Password */}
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
                  placeholder="Create a password"
                  autoComplete="new-password"
                  value={password}
                  disabled={loading}
                  aria-invalid={!!errors.password}
                  aria-describedby="password-rules"
                  onChange={(e) => {
                    setPassword(e.target.value);
                    clearFieldError("password");
                  }}
                  className={inputClass(!!errors.password, "pr-12")}
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3.5 text-slate-400 cursor-pointer"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              {errors.password && (
                <p role="alert" className="text-red-500 text-sm mt-1">
                  {errors.password}
                </p>
              )}
              <p id="password-rules" className="text-xs text-slate-500 mt-2">
                At least 8 characters with an uppercase letter, a lowercase
                letter, a number and a special character.
              </p>
            </div>

            {/* Confirm Password */}
            <div>
              <label
                htmlFor="confirmPassword"
                className="block text-sm font-semibold text-slate-700 mb-2"
              >
                Confirm password
              </label>
              <div className="relative">
                <LockKeyhole
                  size={20}
                  className="absolute left-3 top-3.5 text-slate-400"
                />
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Re-enter your password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  disabled={loading}
                  aria-invalid={!!errors.confirmPassword}
                  aria-describedby={errors.confirmPassword ? "confirm-error" : undefined}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    clearFieldError("confirmPassword");
                  }}
                  className={inputClass(!!errors.confirmPassword, "pr-12")}
                />
                <button
                  type="button"
                  aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-3.5 text-slate-400 cursor-pointer"
                >
                  {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              {errors.confirmPassword && (
                <p id="confirm-error" role="alert" className="text-red-500 text-sm mt-1">
                  {errors.confirmPassword}
                </p>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3.5 rounded-lg transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <LoaderCircle size={20} className="animate-spin" />
                  Creating account...
                </>
              ) : (
                <>
                  Create account
                  <ArrowRight size={19} />
                </>
              )}
            </button>
          </form>

          {/* Back to Login */}
          <div className="mt-8 border-t border-slate-200 pt-6 text-center">
            <p className="text-sm text-slate-500">
              Already have an account?
              <button
                type="button"
                onClick={() => navigate("/")}
                className="ml-1 text-blue-600 font-semibold hover:underline cursor-pointer"
              >
                Sign in
              </button>
            </p>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Register;