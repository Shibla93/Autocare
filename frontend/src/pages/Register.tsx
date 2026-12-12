import { useEffect, useState } from "react";
import { isAxiosError } from "axios";
import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Loader2,
  Phone,
  Play,
} from "lucide-react";
import MechanicNavbar from "../components/MechanicNavbar";
import { getMyJobs, updateJobStatus } from "../services/mechanic.service";
import { showConfirm, showError, showSuccess } from "../utils/alert";
import type { JobCardStatus, MechanicJob } from "../types/jobcard.types";

const STATUS_LABEL: Record<JobCardStatus, string> = {
  assigned: "Assigned",
  inProgress: "In progress",
  completed: "Completed",
};

const getStatusClasses = (status: JobCardStatus): string => {
  switch (status) {
    case "assigned":
      return "bg-amber-50 text-amber-700 border-amber-100";
    case "inProgress":
      return "bg-blue-50 text-blue-700 border-blue-100";
    case "completed":
      return "bg-emerald-50 text-emerald-700 border-emerald-100";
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

const MechanicDashboard = () => {
  const [jobs, setJobs] = useState<MechanicJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    const fetchJobs = async (): Promise<void> => {
      try {
        const response = await getMyJobs();
        setJobs(response.data);
      } catch (err) {
        if (isAxiosError(err) && !err.response) {
          setError("Unable to connect to the server. Please try again.");
        } else {
          setError("Failed to load jobs. Please try again.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, []);

  const handleStatusChange = async (
    jobId: string,
    target: "inProgress" | "completed"
  ): Promise<void> => {
    if (updatingId) return;

    const isComplete = target === "completed";

    const confirmed = await showConfirm(
      isComplete ? "Mark this job as completed?" : "Start this job?",
      isComplete
        ? "The customer will see the service as completed. This cannot be undone."
        : "The job will be marked as in progress.",
      isComplete ? "Yes, complete" : "Yes, start",
      isComplete ? "#059669" : "#2563eb"
    );

    if (!confirmed) return;

    setUpdatingId(jobId);

    try {
      const mechanicNotes = (notes[jobId] ?? "").trim();

      await updateJobStatus(jobId, {
        status: target,
        mechanicNotes: mechanicNotes || undefined,
      });

      setJobs((prev) =>
        prev.map((j) =>
          j._id === jobId
            ? {
                ...j,
                status: target,
                mechanicNotes: mechanicNotes || j.mechanicNotes,
              }
            : j
        )
      );

      void showSuccess(isComplete ? "Job completed" : "Job started");
    } catch (err) {
      if (isAxiosError(err)) {
        if (err.response?.status === 409) {
          void showError("This job cannot be moved to that status.");
        } else if (!err.response) {
          void showError("Unable to connect to the server. Please try again.");
        } else {
          void showError(
            err.response.data?.message ||
              "Failed to update job. Please try again."
          );
        }
      } else {
        void showError("Something went wrong. Please try again.");
      }
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <MechanicNavbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="mb-8">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            My Jobs
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Service jobs assigned to you
          </p>
        </div>

        {loading && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white py-20 shadow-sm">
            <Loader2 className="h-8 w-8 animate-spin text-violet-600" />
            <p className="mt-4 text-sm font-medium text-slate-600">
              Loading jobs...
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

        {!loading && !error && jobs.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white py-20 text-center shadow-sm">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 text-violet-400">
              <ClipboardList className="h-7 w-7" />
            </div>
            <p className="mt-5 text-base font-medium text-slate-900">
              No jobs assigned yet
            </p>
            <p className="mt-1.5 text-sm text-slate-500">
              Jobs assigned by the admin will appear here
            </p>
          </div>
        )}

        {!loading && !error && jobs.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {jobs.map((job) => (
              <div
                key={job._id}
                className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-semibold text-slate-900">
                      {job.booking?.serviceType ?? "Service"}
                    </h3>
                    <p className="mt-1 text-sm text-slate-600">
                      {job.booking?.vehicle?.registrationNumber} ·{" "}
                      {job.booking?.vehicle?.make} {job.booking?.vehicle?.model}
                    </p>
                  </div>

                  <span
                    className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-medium ${getStatusClasses(
                      job.status
                    )}`}
                  >
                    {STATUS_LABEL[job.status]}
                  </span>
                </div>

                {job.booking && (
                  <div className="mt-4 flex items-center gap-1.5 text-xs font-medium text-slate-500">
                    <CalendarClock className="h-3.5 w-3.5 text-slate-400" />
                    {formatDateTime(job.booking.scheduledAt)}
                  </div>
                )}

                {job.booking?.complaint && (
                  <p className="mt-3 text-sm text-slate-500">
                    {job.booking.complaint}
                  </p>
                )}

                {job.workDescription && (
                  <p className="mt-3 text-sm text-slate-600">
                    <span className="font-medium">Work: </span>
                    {job.workDescription}
                  </p>
                )}

                {job.booking?.customer && (
                  <div className="mt-4 border-t border-slate-100 pt-4">
                    <p className="text-sm font-medium text-slate-900">
                      {job.booking.customer.username}
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                      <Phone className="h-3.5 w-3.5 text-slate-400" />
                      {job.booking.customer.mobilenumber}
                    </p>
                  </div>
                )}

                {job.status === "inProgress" && (
                  <textarea
                    rows={2}
                    maxLength={1000}
                    aria-label="Work notes"
                    placeholder="Work notes (optional)"
                    value={notes[job._id] ?? ""}
                    disabled={updatingId === job._id}
                    onChange={(e) =>
                      setNotes((prev) => ({
                        ...prev,
                        [job._id]: e.target.value,
                      }))
                    }
                    className="mt-4 w-full resize-none rounded-xl border border-slate-200 bg-white py-2 px-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 disabled:opacity-60"
                  />
                )}

                {job.status === "completed" && job.mechanicNotes && (
                  <p className="mt-4 rounded-xl bg-slate-50 px-3 py-2 text-sm text-slate-600">
                    {job.mechanicNotes}
                  </p>
                )}

                {job.status === "assigned" && (
                  <button
                    type="button"
                    onClick={() => handleStatusChange(job._id, "inProgress")}
                    disabled={updatingId === job._id}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-violet-700 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {updatingId === job._id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Play className="h-4 w-4" />
                    )}
                    Start job
                  </button>
                )}

                {job.status === "inProgress" && (
                  <button
                    type="button"
                    onClick={() => handleStatusChange(job._id, "completed")}
                    disabled={updatingId === job._id}
                    className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {updatingId === job._id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4" />
                    )}
                    Mark as completed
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

export default MechanicDashboard;