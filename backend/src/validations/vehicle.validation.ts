import { z } from "zod";

const currentYear = new Date().getFullYear();

export const addVehicleSchema = z.object({
  registrationNumber: z
    .string()
    .trim()
    .min(1, "Registration number is required")
    .max(15, "Registration number is too long")
    .regex(
      /^[A-Za-z0-9 -]+$/,
      "Registration number can contain only letters, numbers, spaces and hyphens"
    ),

  make: z
    .string()
    .trim()
    .min(1, "Make is required")
    .max(50, "Make is too long"),

  model: z
    .string()
    .trim()
    .min(1, "Model is required")
    .max(50, "Model is too long"),

  year: z
    .number({ message: "Year must be a number" })
    .int("Year must be a whole number")
    .min(1980, "Enter a valid year")
    .max(currentYear + 1, "Enter a valid year"),

  fuelType: z.enum(["petrol", "diesel", "electric", "hybrid", "cng"], {
    message: "Select a valid fuel type",
  }),
});
export const updateVehicleSchema = addVehicleSchema;