import { useEffect, useState } from "react";
import CustomerNavbar from "../components/CustomerNavbar";
import { showError, showSuccess } from "../utils/alert";
import type { FormEvent } from "react";
import { isAxiosError } from "axios";
import { addVehicle, getMyVehicles } from "../services/vehicle.service";
import type { FuelType, Vehicle } from "../types/vehicle.types";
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

    try {
      const response = await addVehicle({
        registrationNumber: registrationNumber.trim(),
        make: make.trim(),
        model: model.trim(),
        year: Number(year),
        fuelType,
      });

      setVehicles((prev) => [response.data, ...prev]);
            void showSuccess("Vehicle added successfully");
      setRegistrationNumber("");
      setMake("");
      setModel("");
      setYear("");
      setFuelType("petrol");
    }     catch (err) {
      if (isAxiosError(err)) {
        if (err.response?.status === 409) {
          void showError("This vehicle is already registered");
        } else if (!err.response) {
          void showError("Unable to connect to the server. Please try again.");
        } else {
          void showError(
            err.response.data?.message ||
              "Failed to add vehicle. Please try again."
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
    <div className="min-h-screen bg-slate-100 p-8">
       <CustomerNavbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-3xl font-bold text-slate-900">My Vehicles</h1>

            <form
        className="mt-6 max-w-md bg-white rounded-xl border border-slate-200 p-5 space-y-4"
        onSubmit={handleAddVehicle}
        noValidate
      >
        <h2 className="text-lg font-bold text-slate-900">Add vehicle</h2>
            
          
        
                <div>
          <label
            htmlFor="registrationNumber"
            className="block text-sm font-semibold text-slate-700 mb-2"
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
            className={`w-full border rounded-lg py-3 px-4 outline-none focus:ring-2 ${
              fieldErrors.registrationNumber
                ? "border-red-500 focus:ring-red-200"
                : "border-slate-300 focus:ring-blue-500"
            }`}
          />
          {fieldErrors.registrationNumber && (
            <p
              id="registrationNumber-error"
              role="alert"
              className="text-red-500 text-sm mt-1"
            >
              {fieldErrors.registrationNumber}
            </p>
          )}
        </div>

                <div>
          <label
            htmlFor="make"
            className="block text-sm font-semibold text-slate-700 mb-2"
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
            className={`w-full border rounded-lg py-3 px-4 outline-none focus:ring-2 ${
              fieldErrors.make
                ? "border-red-500 focus:ring-red-200"
                : "border-slate-300 focus:ring-blue-500"
            }`}
          />
          {fieldErrors.make && (
            <p
              id="make-error"
              role="alert"
              className="text-red-500 text-sm mt-1"
            >
              {fieldErrors.make}
            </p>
          )}
        </div>

                    <div>
          <label
            htmlFor="model"
            className="block text-sm font-semibold text-slate-700 mb-2"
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
            aria-describedby={fieldErrors.model ? "model-error" : undefined}
            onChange={(e) => {
              setModel(e.target.value);
              setFieldErrors((prev) => ({ ...prev, model: undefined }));
            
            }}
            className={`w-full border rounded-lg py-3 px-4 outline-none focus:ring-2 ${
              fieldErrors.model
                ? "border-red-500 focus:ring-red-200"
                : "border-slate-300 focus:ring-blue-500"
            }`}
          />
          {fieldErrors.model && (
            <p
              id="model-error"
              role="alert"
              className="text-red-500 text-sm mt-1"
            >
              {fieldErrors.model}
            </p>
          )}
        </div>

                    <div>
          <label
            htmlFor="year"
            className="block text-sm font-semibold text-slate-700 mb-2"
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
            className={`w-full border rounded-lg py-3 px-4 outline-none focus:ring-2 ${
              fieldErrors.year
                ? "border-red-500 focus:ring-red-200"
                : "border-slate-300 focus:ring-blue-500"
            }`}
          />
          {fieldErrors.year && (
            <p
              id="year-error"
              role="alert"
              className="text-red-500 text-sm mt-1"
            >
              {fieldErrors.year}
            </p>
          )}
        </div>
                <div>
          <label
            htmlFor="fuelType"
            className="block text-sm font-semibold text-slate-700 mb-2"
          >
            Fuel type
          </label>
          <select
            id="fuelType"
            value={fuelType}
            onChange={(e) => setFuelType(e.target.value as FuelType)}
            className="w-full border border-slate-300 rounded-lg py-3 px-4 outline-none focus:ring-2 focus:ring-blue-500 bg-white cursor-pointer"
          >
            <option value="petrol">Petrol</option>
            <option value="diesel">Diesel</option>
            <option value="electric">Electric</option>
            <option value="hybrid">Hybrid</option>
            <option value="cng">CNG</option>
          </select>
        </div>

                      <button
          type="submit"
          disabled={submitting}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {submitting ? "Adding..." : "Add vehicle"}
        </button>
      </form>

      {loading && <p className="mt-4 text-slate-600">Loading...</p>}

      {error && (
        <div
          role="alert"
          className="mt-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm"
        >
          {error}
        </div>
      )}

      {!loading && !error && vehicles.length === 0 && (
        <p className="mt-4 text-slate-600">No vehicles added yet.</p>
      )}

      {!loading && !error && vehicles.length > 0 && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {vehicles.map((vehicle) => (
            <div
              key={vehicle._id}
              className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm"
            >
              <h2 className="text-lg font-bold text-slate-900">
                {vehicle.registrationNumber}
              </h2>

              <p className="mt-1 text-slate-700">
                {vehicle.make} {vehicle.model}
              </p>

              <div className="mt-3 flex gap-4 text-sm text-slate-500">
                <span>Year: {vehicle.year}</span>
                <span className="capitalize">Fuel: {vehicle.fuelType}</span>
              </div>
            </div>
          ))}
        </div>
      )}
       </main>
    </div>
   
  )
};

export default Vehicles;