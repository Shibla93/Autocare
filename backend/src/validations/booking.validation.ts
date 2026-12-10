import { z } from "zod";

export const addBookingSchema = z.object({
  vehicleId: z
    .string()
    .trim()
    .regex(/^[a-fA-F0-9]{24}$/, "Select a valid vehicle"),

  serviceType: z
    .string()
    .trim()
    .min(1, "Service type is required")
    .max(100, "Service type is too long"),

  complaint: z
    .string()
    .trim()
    .max(500, "Complaint must not exceed 500 characters")
    .optional(),

  scheduledAt: z
    .string()
    .trim()
    .min(1, "Date and time are required")
    .refine((value) => !Number.isNaN(Date.parse(value)), {
      message: "Enter a valid date and time",
    }),
});
export const cancelBookingSchema = z.object({
  reason: z
    .string()
    .trim()
    .max(200, "Reason must not exceed 200 characters")
    .optional(),
});
export const assignMechanicSchema = z.object({
  bookingId: z
    .string()
    .trim()
    .regex(/^[a-fA-F0-9]{24}$/, "Select a valid booking"),

  mechanicId: z
    .string()
    .trim()
    .regex(/^[a-fA-F0-9]{24}$/, "Select a valid mechanic"),

  workDescription: z
    .string()
    .trim()
    .max(500, "Work description must not exceed 500 characters")
    .optional(),

  laborChargePaise: z
    .number({ message: "Labor charge must be a number" })
    .int("Labor charge must be a whole number of paise")
    .min(0, "Labor charge cannot be negative")
    .max(10000000, "Labor charge is too high")
    .optional(),
});

export const updateJobStatusSchema = z.object({
  status: z.enum(["inProgress", "completed"], {
    message: "Status must be inProgress or completed",
  }),

  mechanicNotes: z
    .string()
    .trim()
    .max(1000, "Notes must not exceed 1000 characters")
    .optional(),
});