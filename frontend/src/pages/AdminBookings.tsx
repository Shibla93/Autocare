import { useCallback, useEffect, useState } from "react";
import { isAxiosError } from "axios";
import {
  AlertCircle,
  CalendarClock,
  Check,
  ClipboardList,
  Loader2,
  Mail,
  Phone,
  UserCog,
  X,
} from "lucide-react";
import AdminNavbar from "../components/AdminNavbar";
import {
  assignMechanic,
  confirmBooking,
  getAllBookings,
  getMechanics,
  rejectBooking,
} from "../services/admin.service";
import { showConfirm, showError, showSuccess } from "../utils/alert";
import type { AdminBooking, BookingStatus } from "../types/booking.types";
import type { JobCardStatus, MechanicOption } from "../types/jobcard.types";

type StatusFilter = BookingStatus | "all";
type BookingAction = "confirm" | "reject";

const FILTERS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "completed", label: "Completed" },
  { value: "rejected", label: "Rejected" },
  { value: "cancelled", label: "Cancelled" },
];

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

const JOB_STATUS_LABEL: Record<JobCardStatus, string> = {
  assigned: "Assigned",
  inProgress: "In progress",
  completed: "Completed",
};

const formatDateTime = (isoDate: string): string =>
  new Date(isoDate).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

const AdminBookings = () => {
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [mechanics, setMechanics] = useState<MechanicOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("pending");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const [selectedMechanic, setSelectedMechanic] = useState<
    Record<string, string>
  >({});
  const [laborInput, setLaborInput] = useState<Record<string, string>>({});
  const [assigningId, setAssigningId] = useState<string | null>(null);

  const fetchBookings = useCallback(async (): Promise<void> => {
    setLoading(true);
    setError("");

    try {
      const response = await getAllBookings(
        statusFilter === "all" ? undefined : statusFilter
      );
      setBookings(response.data);
    } catch (err) {
      if (isAxiosError(err) && !err.response) {
        setError("Unable to connect to the server. Please try again.");
      } else {
        setError("Failed to load bookings. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  useEffect(() => {
    const fetchMechanics = async (): Promise<void> => {
      try {
        const response = await getMechanics();
        setMechanics(response.data);
      } catch {
        // The assign dropdown stays empty if mechanics cannot be loaded
      }
    };

    fetchMechanics();
  }, []);

  const handleBookingAction = async (
    bookingId: string,
    action: BookingAction
  ): Promise<void> => {
    if (updatingId) return;

    const isConfirm = action === "confirm";

    const confirmed = await showConfirm(
      isConfirm ? "Confirm this booking?" : "Reject this booking?",
      isConfirm
        ? "The customer will see this booking as confirmed."
        : "The customer will see this booking as rejected. This cannot be undone.",
      isConfirm ? "Yes, confirm" : "Yes, reject",
      isConfirm ? "#2563eb" : "#dc2626"
    );

    if (!confirmed) return;

    setUpdatingId(bookingId);

    const newStatus: BookingStatus = isConfirm ? "confirmed" : "rejected";

    try {
      if (isConfirm) {
        await confirmBooking(bookingId);
      } else {
        await rejectBooking(bookingId);
      }

      setBookings((prev) =>
        statusFilter === "all"
          ? prev.map((b) =>
              b._id === bookingId ? { ...b, status: newStatus } : b
            )
          : prev.filter((b) => b._id !== bookingId)
      );

      void showSuccess(
        isConfirm
          ? "Booking confirmed successfully"
          : "Booking rejected successfully"
      );
    } catch (err) {
      if (isAxiosError(err)) {
        if (err.response?.status === 409) {
          void showError(
            "This booking can no longer be changed. It may have been cancelled by the customer."
          );
          void fetchBookings();
        } else if (err.response?.status === 404) {
          void showError("Booking not found.");
        } else if (!err.response) {
          void showError("Unable to connect to the server. Please try again.");
        } else {
          void showError(
            err.response.data?.message ||
              "Failed to update booking. Please try again."
          );
        }
      } else {
        void showError("Something went wrong. Please try again.");
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const handleAssign = async (bookingId: string): Promise<void> => {
    if (assigningId) return;

    const mechanicId = selectedMechanic[bookingId];

    if (!mechanicId) {
      void showError("Please select a mechanic");
      return;
    }

    const laborRaw = (laborInput[bookingId] ?? "").trim();
    let laborChargePaise: number | undefined;

    if (laborRaw) {
      const rupees = Number(laborRaw);

      if (!Number.isFinite(rupees) || rupees < 0 || rupees > 100000) {
        void showError("Enter a valid labor charge in rupees");
        return;
      }

      laborChargePaise = Math.round(rupees * 100);
    }

    setAssigningId(bookingId);

    try {
      await assignMechanic({ bookingId, mechanicId, laborChargePaise });

      void showSuccess("Mechanic assigned successfully");
      await fetchBookings();
    } catch (err) {
      if (isAxiosError(err)) {
        if (!err.response) {
          void showError("Unable to connect to the server. Please try again.");
        } else {
          void showError(
            err.response.data?.message ||
              "Failed to assign mechanic. Please try again."
          );
          if (err.response.status === 409) {
            void fetchBookings();
          }
        }
      } else {
        void showError("Something went wrong. Please try again.");
      }
    } finally {
      setAssigningId(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <AdminNavbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Bookings
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Review bookings, assign mechanics and track progress
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Filter bookings by status"
          className="mb-6 flex flex-wrap gap-2"
        >
          {FILTERS.map((filter) => {
            const isActive = statusFilter === filter.value;

            return (
              <button
                key={filter.value}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setStatusFilter(filter.value)}
                className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? "border-violet-600 bg-violet-600 text-white"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {filter.label}
              </button>
            );
          })}
        </div>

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
              No bookings found
            </p>
            <p className="mt-1.5 text-sm text-slate-500">
              {statusFilter === "all"
                ? "Customer bookings will appear here"
                : `There are no ${statusFilter} bookings`}
            </p>
          </div>
        )}

        {!loading && !error && bookings.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {bookings.map((booking) => (
              <div
                key={booking._id}
                className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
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

                <div className="mt-4 border-t border-slate-100 pt-4">
                  <p className="text-sm font-medium text-slate-900">
                    {booking.customer?.username}
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                    <Phone className="h-3.5 w-3.5 text-slate-400" />
                    {booking.customer?.mobilenumber}
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                    <Mail className="h-3.5 w-3.5 text-slate-400" />
                    <span className="truncate">{booking.customer?.email}</span>
                  </p>
                </div>

                {booking.status === "pending" && (
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handleBookingAction(booking._id, "reject")}
                      disabled={updatingId === booking._id}
                      className="flex items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-white px-3 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      <X className="h-4 w-4" />
                      Reject
                    </button>

                    <button
                      type="button"
                      onClick={() => handleBookingAction(booking._id, "confirm")}
                      disabled={updatingId === booking._id}
                      className="flex items-center justify-center gap-1.5 rounded-xl bg-violet-600 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-violet-700 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {updatingId === booking._id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Check className="h-4 w-4" />
                      )}
                      Confirm
                    </button>
                  </div>
                )}

                {booking.jobCard && (
                  <div className="mt-4 flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2.5">
                    <span className="flex items-center gap-1.5 text-sm font-medium text-slate-700">
                      <UserCog className="h-4 w-4 text-slate-400" />
                      {booking.jobCard.mechanicName || "Mechanic"}
                    </span>
                    <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-xs font-medium text-slate-600">
                      {JOB_STATUS_LABEL[booking.jobCard.status]}
                    </span>
                  </div>
                )}

                {booking.status === "confirmed" && !booking.jobCard && (
                  <div className="mt-4 space-y-2">
                    {mechanics.length === 0 ? (
                      <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-700">
                        Create a mechanic first from the Mechanics page.
                      </p>
                    ) : (
                      <>
                        <select
                          aria-label="Select mechanic"
                          value={selectedMechanic[booking._id] ?? ""}
                          disabled={assigningId === booking._id}
                          onChange={(e) =>
                            setSelectedMechanic((prev) => ({
                              ...prev,
                              [booking._id]: e.target.value,
                            }))
                          }
                          className="w-full rounded-xl border border-slate-200 bg-white py-2 px-3 text-sm text-slate-900 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 cursor-pointer disabled:opacity-60"
                        >
                          <option value="">Select a mechanic</option>
                          {mechanics.map((m) => (
                            <option key={m._id} value={m._id}>
                              {m.username}
                            </option>
                          ))}
                        </select>

                        <input
                          type="text"
                          inputMode="decimal"
                          aria-label="Labor charge in rupees"
                          placeholder="Labor charge in rupees (optional)"
                          value={laborInput[booking._id] ?? ""}
                          disabled={assigningId === booking._id}
                          onChange={(e) =>
                            setLaborInput((prev) => ({
                              ...prev,
                              [booking._id]: e.target.value.replace(
                                /[^0-9.]/g,
                                ""
                              ),
                            }))
                          }
                          className="w-full rounded-xl border border-slate-200 bg-white py-2 px-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 disabled:opacity-60"
                        />

                        <button
                          type="button"
                          onClick={() => handleAssign(booking._id)}
                          disabled={assigningId === booking._id}
                          className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-violet-700 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                          {assigningId === booking._id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <UserCog className="h-4 w-4" />
                          )}
                          Assign mechanic
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminBookings;