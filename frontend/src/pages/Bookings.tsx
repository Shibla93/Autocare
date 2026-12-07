import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { isAxiosError } from "axios";
import {
  CalendarClock,
  ClipboardList,
  Loader2,
  AlertCircle,
  Plus,
    XCircle,
} from "lucide-react";
import CustomerNavbar from "../components/CustomerNavbar";
import { addBooking, getMyBookings,  cancelBooking, } from "../services/booking.service";
import { getMyVehicles } from "../services/vehicle.service";
import { showConfirm,showError, showSuccess } from "../utils/alert";
import type { Booking, BookingStatus } from "../types/booking.types";
import type { Vehicle } from "../types/vehicle.types";

interface BookingFieldErrors {
  vehicleId?: string;
  serviceType?: string;
  scheduledAt?: string;
}

const SERVICE_TYPES: string[] = [
  "General Service",
  "Oil Change",
  "Brake Service",
  "Tyre and Wheel Care",
  "Battery Service",
  "AC Service",
  "Engine Diagnostics",
  "Other",
];

const getMinDateTime = (): string => {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 16);
};

const getStatusClasses = (status: BookingStatus): string => {
  switch (status) {
    case "pending":
      return "bg-amber-50 text-amber-700 border-amber-100";
    case "confirmed":
      return "bg-blue-50 text-blue-700 border-blue-100";
    case "completed":
      return "bg-emerald-50 text-emerald-700 border-emerald-100";
    case "rejected":
    case "cancelled":
      return "bg-red-50 text-red-700 border-red-100";
    default:
      return "bg-slate-100 text-slate-700 border-slate-200";
  }
};

const formatDateTime = (isoDate: string): string =>
  new Date(isoDate).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

const inputClass = (hasError: boolean): string =>
  `w-full rounded-xl border bg-white py-2.5 px-3.5 text-sm text-slate-900 outline-none transition-colors focus:ring-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
    hasError
      ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
      : "border-slate-200 focus:border-violet-500 focus:ring-violet-500/20"
  }`;

const Bookings = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [vehicleId, setVehicleId] = useState("");
  const [serviceType, setServiceType] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [complaint, setComplaint] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<BookingFieldErrors>({});
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  useEffect(() => {
    const fetchData = async (): Promise<void> => {
      try {
        const [bookingsResponse, vehiclesResponse] = await Promise.all([
          getMyBookings(),
          getMyVehicles(),
        ]);

        setBookings(bookingsResponse.data);
        setVehicles(vehiclesResponse.data);
      } catch (err) {
        if (isAxiosError(err) && !err.response) {
          setError("Unable to connect to the server. Please try again.");
        } else {
          setError("Failed to load bookings. Please try again.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const validateForm = (): boolean => {
    const newErrors: BookingFieldErrors = {};

    if (!vehicleId) {
      newErrors.vehicleId = "Please select a vehicle";
    }

    if (!serviceType) {
      newErrors.serviceType = "Please select a service type";
    }

    if (!scheduledAt) {
      newErrors.scheduledAt = "Date and time are required";
    } else if (new Date(scheduledAt).getTime() <= Date.now()) {
      newErrors.scheduledAt = "Please select a future date and time";
    }

    setFieldErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAddBooking = async (
    e: FormEvent<HTMLFormElement>
  ): Promise<void> => {
    e.preventDefault();

    if (submitting) return;

    if (!validateForm()) return;

    setSubmitting(true);

    try {
      await addBooking({
        vehicleId,
        serviceType,
        complaint: complaint.trim() || undefined,
        scheduledAt: new Date(scheduledAt).toISOString(),
      });

      const refreshed = await getMyBookings();
      setBookings(refreshed.data);

      void showSuccess("Booking created successfully");

      setVehicleId("");
      setServiceType("");
      setScheduledAt("");
      setComplaint("");
      setFieldErrors({});
    } catch (err) {
      if (isAxiosError(err)) {
        if (!err.response) {
          void showError("Unable to connect to the server. Please try again.");
        } else {
          void showError(
            err.response.data?.message ||
              "Failed to create booking. Please try again."
          );
        }
      } else {
        void showError("Something went wrong. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };
  const handleCancelBooking = async (bookingId: string): Promise<void> => {
    if (cancellingId) return;

    const confirmed = await showConfirm(
      "Cancel this booking?",
      "This cannot be undone.",
      "Yes, cancel booking"
    );

    if (!confirmed) return;

    setCancellingId(bookingId);

    try {
      await cancelBooking(bookingId);

      setBookings((prev) =>
        prev.map((b) =>
          b._id === bookingId ? { ...b, status: "cancelled" } : b
        )
      );
      void showSuccess("Booking cancelled successfully");
    } catch (err) {
      if (isAxiosError(err)) {
        if (err.response?.status === 409) {
          void showError(
            "This booking can no longer be cancelled. Only pending bookings can be cancelled."
          );
        } else if (err.response?.status === 404) {
          void showError("Booking not found.");
        } else if (!err.response) {
          void showError("Unable to connect to the server. Please try again.");
        } else {
          void showError(
            err.response.data?.message ||
              "Failed to cancel booking. Please try again."
          );
        }
      } else {
        void showError("Something went wrong. Please try again.");
      }
    } finally {
      setCancellingId(null);
    }
  };
  return (
    <div className="min-h-screen bg-slate-50">
      <CustomerNavbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="mb-8">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            My Bookings
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Track your service bookings
          </p>
        </div>

        <form
          className="mb-8 max-w-xl rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm space-y-5"
          onSubmit={handleAddBooking}
          noValidate
        >
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
              <Plus className="h-4 w-4" />
            </div>
            <h2 className="text-base font-semibold text-slate-900">
              Book a service
            </h2>
          </div>

          {/* Vehicle */}
          <div>
            <label
              htmlFor="vehicleId"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              Vehicle
            </label>

            {vehicles.length === 0 ? (
              <p className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm text-amber-700">
                Add a vehicle first from the My Vehicles page.
              </p>
            ) : (
              <select
                id="vehicleId"
                value={vehicleId}
                disabled={submitting}
                aria-invalid={!!fieldErrors.vehicleId}
                aria-describedby={
                  fieldErrors.vehicleId ? "vehicleId-error" : undefined
                }
                onChange={(e) => {
                  setVehicleId(e.target.value);
                  setFieldErrors((prev) => ({ ...prev, vehicleId: undefined }));
                }}
                className={inputClass(!!fieldErrors.vehicleId)}
              >
                <option value="">Select a vehicle</option>
                {vehicles.map((vehicle) => (
                  <option key={vehicle._id} value={vehicle._id}>
                    {vehicle.registrationNumber} · {vehicle.make}{" "}
                    {vehicle.model}
                  </option>
                ))}
              </select>
            )}

            {fieldErrors.vehicleId && (
              <p
                id="vehicleId-error"
                role="alert"
                className="mt-1.5 flex items-center gap-1.5 text-sm text-red-600"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                {fieldErrors.vehicleId}
              </p>
            )}
          </div>

          {/* Service type */}
          <div>
            <label
              htmlFor="serviceType"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              Service type
            </label>
            <select
              id="serviceType"
              value={serviceType}
              disabled={submitting}
              aria-invalid={!!fieldErrors.serviceType}
              aria-describedby={
                fieldErrors.serviceType ? "serviceType-error" : undefined
              }
              onChange={(e) => {
                setServiceType(e.target.value);
                setFieldErrors((prev) => ({ ...prev, serviceType: undefined }));
              }}
              className={inputClass(!!fieldErrors.serviceType)}
            >
              <option value="">Select a service</option>
              {SERVICE_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
            {fieldErrors.serviceType && (
              <p
                id="serviceType-error"
                role="alert"
                className="mt-1.5 flex items-center gap-1.5 text-sm text-red-600"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                {fieldErrors.serviceType}
              </p>
            )}
          </div>

          {/* Date and time */}
          <div>
            <label
              htmlFor="scheduledAt"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              Date and time
            </label>
            <input
              id="scheduledAt"
              type="datetime-local"
              min={getMinDateTime()}
              value={scheduledAt}
              disabled={submitting}
              aria-invalid={!!fieldErrors.scheduledAt}
              aria-describedby={
                fieldErrors.scheduledAt ? "scheduledAt-error" : undefined
              }
              onChange={(e) => {
                setScheduledAt(e.target.value);
                setFieldErrors((prev) => ({ ...prev, scheduledAt: undefined }));
              }}
              className={inputClass(!!fieldErrors.scheduledAt)}
            />
            {fieldErrors.scheduledAt && (
              <p
                id="scheduledAt-error"
                role="alert"
                className="mt-1.5 flex items-center gap-1.5 text-sm text-red-600"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                {fieldErrors.scheduledAt}
              </p>
            )}
          </div>

          {/* Complaint */}
          <div>
            <label
              htmlFor="complaint"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              Complaint <span className="text-slate-400">(optional)</span>
            </label>
            <textarea
              id="complaint"
              rows={3}
              maxLength={500}
              placeholder="Describe the issue, e.g. engine noise"
              value={complaint}
              disabled={submitting}
              onChange={(e) => setComplaint(e.target.value)}
              className="w-full resize-none rounded-xl border border-slate-200 bg-white py-2.5 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition-colors focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 disabled:opacity-60 disabled:cursor-not-allowed"
            />
            <p className="mt-1 text-right text-xs text-slate-400">
              {complaint.length}/500
            </p>
          </div>

          <button
            type="submit"
            disabled={submitting || vehicles.length === 0}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-medium text-white shadow-sm shadow-violet-200 transition-all hover:bg-violet-700 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-violet-500/30 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed disabled:shadow-none"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Booking...
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" />
                Book service
              </>
            )}
          </button>
        </form>

        {loading && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white py-20 shadow-sm">
            <Loader2 className="h-8 w-8 animate-spin text-violet-600" />
            <p className="mt-4 text-sm font-medium text-slate-600">
              Loading bookings...
            </p>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-600"
          >
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-500" />
            <span>{error}</span>
          </div>
        )}

        {!loading && !error && bookings.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white py-20 text-center shadow-sm">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 text-violet-400">
              <ClipboardList className="h-7 w-7" />
            </div>
            <p className="mt-5 text-base font-medium text-slate-900">
              No bookings yet
            </p>
            <p className="mt-1.5 text-sm text-slate-500">
              Your service bookings will appear here
            </p>
          </div>
        )}

        {!loading && !error && bookings.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {bookings.map((booking) => (
              <div
                key={booking._id}
                className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-semibold text-slate-900">
                      {booking.serviceType}
                    </h3>
                    <p className="mt-1 text-sm text-slate-600">
                      {booking.vehicle?.registrationNumber} ·{" "}
                      {booking.vehicle?.make} {booking.vehicle?.model}
                    </p>
                  </div>

                  <span
                    className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${getStatusClasses(
                      booking.status
                    )}`}
                  >
                    {booking.status}
                  </span>
                </div>

                <div className="mt-4 flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <CalendarClock className="h-3.5 w-3.5 text-slate-400" />
                  {formatDateTime(booking.scheduledAt)}
                </div>

                {booking.complaint && (
                  <p className="mt-3 text-sm text-slate-500">
                    {booking.complaint}
                  </p>
                )}
                                {booking.status === "pending" && (
                  <button
                    type="button"
                    onClick={() => handleCancelBooking(booking._id)}
                    disabled={cancellingId === booking._id}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {cancellingId === booking._id ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Cancelling...
                      </>
                    ) : (
                      <>
                        <XCircle className="h-4 w-4" />
                        Cancel booking
                      </>
                    )}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default Bookings;