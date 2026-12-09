import { useState } from "react";
import type { FormEvent } from "react";
import { isAxiosError } from "axios";
import {
  AlertCircle,
  Eye,
  EyeOff,
  Loader2,
  Mail,
  Phone,
  User,
  UserPlus,
  LockKeyhole,
} from "lucide-react";
import AdminNavbar from "../components/AdminNavbar";
import { createMechanic } from "../services/admin.service";
import { showError, showSuccess } from "../utils/alert";

interface MechanicFieldErrors {
  username?: string;
  email?: string;
  mobilenumber?: string;
  password?: string;
}

const inputClass = (hasError: boolean, rightPadding = "pr-4"): string =>
  `w-full rounded-xl border bg-white py-2.5 pl-10 ${rightPadding} text-sm text-slate-900 placeholder:text-slate-400 outline-none transition-colors focus:ring-2 disabled:opacity-60 disabled:cursor-not-allowed ${
    hasError
      ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
      : "border-slate-200 focus:border-violet-500 focus:ring-violet-500/20"
  }`;

const AdminMechanics = () => {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [mobilenumber, setMobilenumber] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<MechanicFieldErrors>({});

  const clearFieldError = (field: keyof MechanicFieldErrors): void => {
    setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const validateForm = (): boolean => {
    const newErrors: MechanicFieldErrors = {};
    const trimmedUsername = username.trim();
    const trimmedEmail = email.trim();
    const trimmedMobile = mobilenumber.trim();

    if (!trimmedUsername) {
      newErrors.username = "Username is required";
    } else if (trimmedUsername.length < 3) {
      newErrors.username = "Username must be at least 3 characters";
    } else if (trimmedUsername.length > 30) {
      newErrors.username = "Username must not exceed 30 characters";
    }

    if (!trimmedEmail) {
      newErrors.email = "Email is required";
    } else if (
      !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(trimmedEmail)
    ) {
      newErrors.email = "Enter a valid email address";
    }

    if (!trimmedMobile) {
      newErrors.mobilenumber = "Mobile number is required";
    } else if (!/^\d{10}$/.test(trimmedMobile)) {
      newErrors.mobilenumber = "Enter a valid 10-digit mobile number";
    }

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

    setFieldErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleCreateMechanic = async (
    e: FormEvent<HTMLFormElement>
  ): Promise<void> => {
    e.preventDefault();

    if (submitting) return;

    if (!validateForm()) return;

    setSubmitting(true);

    try {
      await createMechanic({
        username: username.trim(),
        email: email.trim().toLowerCase(),
        password,
        mobilenumber: mobilenumber.trim(),
      });

      void showSuccess("Mechanic account created successfully");

      setUsername("");
      setEmail("");
      setMobilenumber("");
      setPassword("");
      setFieldErrors({});
    } catch (err) {
      if (isAxiosError(err)) {
        if (err.response?.status === 409) {
          void showError("A user with this email already exists");
        } else if (!err.response) {
          void showError("Unable to connect to the server. Please try again.");
        } else {
          void showError(
            err.response.data?.message ||
              "Failed to create mechanic. Please try again."
          );
        }
      } else {
        void showError("Something went wrong. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <AdminNavbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="mb-8">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Mechanics
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Create login accounts for your mechanics
          </p>
        </div>

        <form
          className="max-w-xl rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm space-y-5"
          onSubmit={handleCreateMechanic}
          noValidate
        >
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
              <UserPlus className="h-4 w-4" />
            </div>
            <h2 className="text-base font-semibold text-slate-900">
              Add mechanic
            </h2>
          </div>

          {/* Username */}
          <div>
            <label
              htmlFor="username"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              Username
            </label>
            <div className="relative">
              <User className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                id="username"
                type="text"
                placeholder="Mechanic name"
                value={username}
                disabled={submitting}
                aria-invalid={!!fieldErrors.username}
                aria-describedby={
                  fieldErrors.username ? "username-error" : undefined
                }
                onChange={(e) => {
                  setUsername(e.target.value);
                  clearFieldError("username");
                }}
                className={inputClass(!!fieldErrors.username)}
              />
            </div>
            {fieldErrors.username && (
              <p
                id="username-error"
                role="alert"
                className="mt-1.5 flex items-center gap-1.5 text-sm text-red-600"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                {fieldErrors.username}
              </p>
            )}
          </div>

          {/* Email */}
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              Email address
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                id="email"
                type="email"
                placeholder="mechanic@example.com"
                autoComplete="off"
                value={email}
                disabled={submitting}
                aria-invalid={!!fieldErrors.email}
                aria-describedby={fieldErrors.email ? "email-error" : undefined}
                onChange={(e) => {
                  setEmail(e.target.value);
                  clearFieldError("email");
                }}
                className={inputClass(!!fieldErrors.email)}
              />
            </div>
            {fieldErrors.email && (
              <p
                id="email-error"
                role="alert"
                className="mt-1.5 flex items-center gap-1.5 text-sm text-red-600"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                {fieldErrors.email}
              </p>
            )}
          </div>

          {/* Mobile */}
          <div>
            <label
              htmlFor="mobilenumber"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              Mobile number
            </label>
            <div className="relative">
              <Phone className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                id="mobilenumber"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                placeholder="10-digit mobile number"
                value={mobilenumber}
                disabled={submitting}
                aria-invalid={!!fieldErrors.mobilenumber}
                aria-describedby={
                  fieldErrors.mobilenumber ? "mobilenumber-error" : undefined
                }
                onChange={(e) => {
                  setMobilenumber(e.target.value.replace(/\D/g, ""));
                  clearFieldError("mobilenumber");
                }}
                className={inputClass(!!fieldErrors.mobilenumber)}
              />
            </div>
            {fieldErrors.mobilenumber && (
              <p
                id="mobilenumber-error"
                role="alert"
                className="mt-1.5 flex items-center gap-1.5 text-sm text-red-600"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                {fieldErrors.mobilenumber}
              </p>
            )}
          </div>

          {/* Password */}
          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              Temporary password
            </label>
            <div className="relative">
              <LockKeyhole className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Create a password"
                autoComplete="new-password"
                value={password}
                disabled={submitting}
                aria-invalid={!!fieldErrors.password}
                aria-describedby="password-rules"
                onChange={(e) => {
                  setPassword(e.target.value);
                  clearFieldError("password");
                }}
                className={inputClass(!!fieldErrors.password, "pr-11")}
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            {fieldErrors.password && (
              <p
                role="alert"
                className="mt-1.5 flex items-center gap-1.5 text-sm text-red-600"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                {fieldErrors.password}
              </p>
            )}
            <p id="password-rules" className="mt-1.5 text-xs text-slate-500">
              At least 8 characters with an uppercase letter, a lowercase
              letter, a number and a special character. Share it with the
              mechanic securely.
            </p>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-medium text-white shadow-sm shadow-violet-200 transition-all hover:bg-violet-700 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-violet-500/30 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed disabled:shadow-none"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <UserPlus className="h-4 w-4" />
                Create mechanic
              </>
            )}
          </button>
        </form>
      </main>
    </div>
  );
};

export default AdminMechanics;