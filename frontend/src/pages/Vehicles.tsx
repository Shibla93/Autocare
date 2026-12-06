import { useEffect, useState } from "react";
import CustomerNavbar from "../components/CustomerNavbar";
import { showConfirm, showError, showSuccess } from "../utils/alert";

import type { FormEvent } from "react";
import { isAxiosError } from "axios";
import {
  addVehicle,
  deleteVehicle,
  getMyVehicles,
   updateVehicle,
} from "../services/vehicle.service";
import type { FuelType, Vehicle } from "../types/vehicle.types";
import {
  Car,
  Plus,
  Fuel,
  Calendar,
  AlertCircle,
  Loader2,
  Gauge,
  Trash2,
    Pencil,
} from "lucide-react";

interface VehicleFieldErrors {
  registrationNumber?: string;
  make?: string;
  model?: string;
  year?: string;
}

const Vehicles = () => {
  const [fieldErrors, setFieldErrors] = useState<VehicleFieldErrors>({});
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [registrationNumber, setRegistrationNumber] = useState("");
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [fuelType, setFuelType] = useState<FuelType>("petrol");
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
    const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    const fetchVehicles = async (): Promise<void> => {
      try {
        const response = await getMyVehicles();
        setVehicles(response.data);
      } catch (err) {
        if (isAxiosError(err) && !err.response) {
          setError("Unable to connect to the server. Please try again.");
        } else {
          setError("Failed to load vehicles. Please try again.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchVehicles();
  }, []);

  const validateForm = (): boolean => {
    const newErrors: VehicleFieldErrors = {};
    const trimmedReg = registrationNumber.trim();
    const trimmedMake = make.trim();
    const trimmedModel = model.trim();
    const currentYear = new Date().getFullYear();

    // Registration number
    if (!trimmedReg) {
      newErrors.registrationNumber = "Registration number is required";
    } else if (trimmedReg.length > 15) {
      newErrors.registrationNumber = "Registration number is too long";
    } else if (!/^[A-Za-z0-9 -]+$/.test(trimmedReg)) {
      newErrors.registrationNumber =
        "Use only letters, numbers, spaces and hyphens";
    }

    // Make
    if (!trimmedMake) {
      newErrors.make = "Make is required";
    } else if (trimmedMake.length > 50) {
      newErrors.make = "Make is too long";
    }

    // Model
    if (!trimmedModel) {
      newErrors.model = "Model is required";
    } else if (trimmedModel.length > 50) {
      newErrors.model = "Model is too long";
    }

    // Year
    if (!year) {
      newErrors.year = "Year is required";
    } else if (Number(year) < 1980 || Number(year) > currentYear + 1) {
      newErrors.year = `Enter a year between 1980 and ${currentYear + 1}`;
    }

    setFieldErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

    const handleAddVehicle = async (
    e: FormEvent<HTMLFormElement>
  ): Promise<void> => {
    e.preventDefault();

    if (submitting) return;

    if (!validateForm()) return;

    setSubmitting(true);

    const vehicleData = {
      registrationNumber: registrationNumber.trim(),
      make: make.trim(),
      model: model.trim(),
      year: Number(year),
      fuelType,
    };

    try {
      if (editingId) {
        const response = await updateVehicle(editingId, vehicleData);

        setVehicles((prev) =>
          prev.map((v) => (v._id === editingId ? response.data : v))
        );
        void showSuccess("Vehicle updated successfully");
        handleCancelEdit();
      } else {
        const response = await addVehicle(vehicleData);

        setVehicles((prev) => [response.data, ...prev]);
        void showSuccess("Vehicle added successfully");
        setRegistrationNumber("");
        setMake("");
        setModel("");
        setYear("");
        setFuelType("petrol");
      }
    } catch (err) {
      const action = editingId ? "update" : "add";

      if (isAxiosError(err)) {
        if (err.response?.status === 409) {
          void showError("This vehicle is already registered");
        } else if (err.response?.status === 404) {
          void showError("Vehicle not found. It may have been deleted.");
        } else if (!err.response) {
          void showError("Unable to connect to the server. Please try again.");
        } else {
          void showError(
            err.response.data?.message ||
              `Failed to ${action} vehicle. Please try again.`
          );
        }
      } else {
        void showError("Something went wrong. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };
  const handleDeleteVehicle = async (vehicleId: string): Promise<void> => {
    if (deletingId) return;

    const confirmed = await showConfirm(
      "Delete this vehicle?",
      "It will be removed from your vehicle list."
    );

    if (!confirmed) return;

    setDeletingId(vehicleId);

    try {
      await deleteVehicle(vehicleId);

      setVehicles((prev) => prev.filter((v) => v._id !== vehicleId));
      void showSuccess("Vehicle deleted successfully");
    } catch (err) {
      if (isAxiosError(err)) {
        if (err.response?.status === 404) {
          void showError("Vehicle not found. It may already be deleted.");
        } else if (!err.response) {
          void showError("Unable to connect to the server. Please try again.");
        } else {
          void showError(
            err.response.data?.message ||
              "Failed to delete vehicle. Please try again."
          );
        }
      } else {
        void showError("Something went wrong. Please try again.");
      }
    } finally {
      setDeletingId(null);
    }
  };
  const handleStartEdit = (vehicle: Vehicle): void => {
    setEditingId(vehicle._id);
    setRegistrationNumber(vehicle.registrationNumber);
    setMake(vehicle.make);
    setModel(vehicle.model);
    setYear(String(vehicle.year));
    setFuelType(vehicle.fuelType);
    setFieldErrors({});
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCancelEdit = (): void => {
    setEditingId(null);
    setRegistrationNumber("");
    setMake("");
    setModel("");
    setYear("");
    setFuelType("petrol");
    setFieldErrors({});
  };
  const getFuelBadgeClasses = (type: string) => {
    switch (type) {
      case "petrol":
        return "bg-orange-50 text-orange-700 border-orange-100";
      case "diesel":
        return "bg-slate-100 text-slate-700 border-slate-200";
      case "electric":
        return "bg-emerald-50 text-emerald-700 border-emerald-100";
      case "hybrid":
        return "bg-teal-50 text-teal-700 border-teal-100";
      case "cng":
        return "bg-violet-50 text-violet-700 border-violet-100";
      default:
        return "bg-slate-100 text-slate-700 border-slate-200";
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <CustomerNavbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Page header */}
        <div className="mb-10">
          <div className="flex items-center gap-3">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                My Vehicles
              </h1>
              <p className="mt-0.5 text-sm text-slate-500">
                Manage your registered vehicles
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-5">
          {/* Add vehicle form */}
          <div className="lg:col-span-2">
            <form
              className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-5"
              onSubmit={handleAddVehicle}
              noValidate
            >
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
                  <Plus className="h-4 w-4" />
                </div>
                               <h2 className="text-base font-semibold text-slate-900">
                  {editingId ? "Edit vehicle" : "Add vehicle"}
                </h2>
              </div>

              {/* Registration number */}
              <div>
                <label
                  htmlFor="registrationNumber"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Registration number
                </label>
                <input
                  id="registrationNumber"
                  type="text"
                  placeholder="KL07AB1234"
                  value={registrationNumber}
                  disabled={submitting}
                  aria-invalid={!!fieldErrors.registrationNumber}
                  aria-describedby={
                    fieldErrors.registrationNumber
                      ? "registrationNumber-error"
                      : undefined
                  }
                  onChange={(e) => {
                    setRegistrationNumber(e.target.value.toUpperCase());
                    setFieldErrors((prev) => ({
                      ...prev,
                      registrationNumber: undefined,
                    }));
                  }}
                  className={`w-full rounded-xl border bg-white py-2.5 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition-colors focus:ring-2 disabled:opacity-60 disabled:cursor-not-allowed ${
                    fieldErrors.registrationNumber
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                      : "border-slate-200 focus:border-violet-500 focus:ring-violet-500/20"
                  }`}
                />
                {fieldErrors.registrationNumber && (
                  <p
                    id="registrationNumber-error"
                    role="alert"
                    className="mt-1.5 flex items-center gap-1.5 text-sm text-red-600"
                  >
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    {fieldErrors.registrationNumber}
                  </p>
                )}
              </div>

              {/* Make */}
              <div>
                <label
                  htmlFor="make"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Make
                </label>
                <input
                  id="make"
                  type="text"
                  placeholder="Maruti Suzuki"
                  value={make}
                  disabled={submitting}
                  aria-invalid={!!fieldErrors.make}
                  aria-describedby={fieldErrors.make ? "make-error" : undefined}
                  onChange={(e) => {
                    setMake(e.target.value);
                    setFieldErrors((prev) => ({ ...prev, make: undefined }));
                  }}
                  className={`w-full rounded-xl border bg-white py-2.5 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition-colors focus:ring-2 disabled:opacity-60 disabled:cursor-not-allowed ${
                    fieldErrors.make
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                      : "border-slate-200 focus:border-violet-500 focus:ring-violet-500/20"
                  }`}
                />
                {fieldErrors.make && (
                  <p
                    id="make-error"
                    role="alert"
                    className="mt-1.5 flex items-center gap-1.5 text-sm text-red-600"
                  >
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    {fieldErrors.make}
                  </p>
                )}
              </div>

              {/* Model */}
              <div>
                <label
                  htmlFor="model"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Model
                </label>
                <input
                  id="model"
                  type="text"
                  placeholder="Swift"
                  value={model}
                  disabled={submitting}
                  aria-invalid={!!fieldErrors.model}
                  aria-describedby={
                    fieldErrors.model ? "model-error" : undefined
                  }
                  onChange={(e) => {
                    setModel(e.target.value);
                    setFieldErrors((prev) => ({ ...prev, model: undefined }));
                  }}
                  className={`w-full rounded-xl border bg-white py-2.5 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition-colors focus:ring-2 disabled:opacity-60 disabled:cursor-not-allowed ${
                    fieldErrors.model
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                      : "border-slate-200 focus:border-violet-500 focus:ring-violet-500/20"
                  }`}
                />
                {fieldErrors.model && (
                  <p
                    id="model-error"
                    role="alert"
                    className="mt-1.5 flex items-center gap-1.5 text-sm text-red-600"
                  >
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    {fieldErrors.model}
                  </p>
                )}
              </div>

              {/* Year */}
              <div>
                <label
                  htmlFor="year"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Year
                </label>
                <input
                  id="year"
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  placeholder="2021"
                  value={year}
                  disabled={submitting}
                  aria-invalid={!!fieldErrors.year}
                  aria-describedby={fieldErrors.year ? "year-error" : undefined}
                  onChange={(e) => {
                    setYear(e.target.value.replace(/\D/g, ""));
                    setFieldErrors((prev) => ({ ...prev, year: undefined }));
                  }}
                  className={`w-full rounded-xl border bg-white py-2.5 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition-colors focus:ring-2 disabled:opacity-60 disabled:cursor-not-allowed ${
                    fieldErrors.year
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                      : "border-slate-200 focus:border-violet-500 focus:ring-violet-500/20"
                  }`}
                />
                {fieldErrors.year && (
                  <p
                    id="year-error"
                    role="alert"
                    className="mt-1.5 flex items-center gap-1.5 text-sm text-red-600"
                  >
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    {fieldErrors.year}
                  </p>
                )}
              </div>

              {/* Fuel type */}
              <div>
                <label
                  htmlFor="fuelType"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Fuel type
                </label>
                <div className="relative">
                  <select
                    id="fuelType"
                    value={fuelType}
                    onChange={(e) => setFuelType(e.target.value as FuelType)}
                    disabled={submitting}
                    className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-2.5 px-3.5 pr-10 text-sm text-slate-900 outline-none transition-colors focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    <option value="petrol">Petrol</option>
                    <option value="diesel">Diesel</option>
                    <option value="electric">Electric</option>
                    <option value="hybrid">Hybrid</option>
                    <option value="cng">CNG</option>
                  </select>
                  <Fuel className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                </div>
              </div>

                            <button
                type="submit"
                disabled={submitting}
                className="mt-2 w-full flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-medium text-white shadow-sm shadow-violet-200 transition-all hover:bg-violet-700 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-violet-500/30 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed disabled:shadow-none"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {editingId ? "Updating..." : "Adding..."}
                  </>
                ) : (
                  <>
                    {editingId ? (
                      <Pencil className="h-4 w-4" />
                    ) : (
                      <Plus className="h-4 w-4" />
                    )}
                    {editingId ? "Update vehicle" : "Add vehicle"}
                  </>
                )}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  disabled={submitting}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  Cancel
                </button>
              )}
            </form>
          </div>

          {/* Vehicles list */}
          <div className="lg:col-span-3">
            {loading && (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white py-20 shadow-sm">
                <Loader2 className="h-8 w-8 animate-spin text-violet-600" />
                <p className="mt-4 text-sm font-medium text-slate-600">
                  Loading vehicles...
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

            {!loading && !error && vehicles.length === 0 && (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white py-20 text-center shadow-sm">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 text-violet-400">
                  <Car className="h-7 w-7" />
                </div>
                <p className="mt-5 text-base font-medium text-slate-900">
                  No vehicles added yet
                </p>
                <p className="mt-1.5 text-sm text-slate-500">
                  Add your first vehicle using the form
                </p>
              </div>
            )}

            {!loading && !error && vehicles.length > 0 && (
              <div className="grid gap-4 sm:grid-cols-2">
                {vehicles.map((vehicle) => (
                  <div
                    key={vehicle._id}
                    className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all duration-300 hover:border-violet-200 hover:shadow-md hover:shadow-violet-100/40"
                  >
                    <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-violet-500 to-purple-500 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-semibold tracking-tight text-slate-900">
                          {vehicle.registrationNumber}
                        </h3>
                        <p className="mt-1 text-sm text-slate-600">
                          {vehicle.make} {vehicle.model}
                        </p>
                      </div>

                                            <div className="flex shrink-0 items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleStartEdit(vehicle)}
                          disabled={deletingId === vehicle._id || submitting}
                          aria-label={`Edit vehicle ${vehicle.registrationNumber}`}
                          className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-500 transition-colors hover:bg-violet-50 hover:text-violet-600 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteVehicle(vehicle._id)}
                          disabled={deletingId === vehicle._id}
                          aria-label={`Delete vehicle ${vehicle.registrationNumber}`}
                          className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                          {deletingId === vehicle._id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <div className="inline-flex items-center gap-1.5 rounded-lg bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" />
                        {vehicle.year}
                      </div>

                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${getFuelBadgeClasses(
                          vehicle.fuelType
                        )}`}
                      >
                        <Gauge className="h-3 w-3 opacity-70" />
                        {vehicle.fuelType}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Vehicles;