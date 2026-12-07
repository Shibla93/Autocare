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