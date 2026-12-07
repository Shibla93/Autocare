
export const MESSAGES = {
  COMMON: {
    SERVER_RUNNING: "AutoCare API is running",
    SERVER_ERROR: "Internal server error",
    NOT_FOUND: "Resource not found",
  },

  AUTH: {
    LOGIN_SUCCESS: "Login successful",
    REGISTER_SUCCESS: "Registration successful",
    INVALID_CREDENTIALS: "Invalid email or password",
    UNAUTHORIZED: "Authentication required",
  },

  USER: {
    NOT_FOUND: "User not found",
  },
    ADMIN: {
    MECHANIC_CREATED: "Mechanic account created successfully",
    EMAIL_EXISTS: "Email already registered",
    
  },
   VEHICLE: {
    ADDED: "Vehicle added successfully",
    ALREADY_EXISTS: "Vehicle already registered",
      RETRIEVED: "Vehicles retrieved successfully",
          DELETED: "Vehicle deleted successfully",
    NOT_FOUND: "Vehicle not found",
        UPDATED: "Vehicle updated successfully",
  },
    BOOKING: {
    CREATED: "Booking created successfully",
    RETRIEVED: "Bookings retrieved successfully",
    NOT_FOUND: "Booking not found",
    VEHICLE_NOT_FOUND: "Vehicle not found",
    PAST_DATE: "Please select a future date and time",
        CANCELLED: "Booking cancelled successfully",
    CANNOT_CANCEL: "Only pending bookings can be cancelled",
        CONFIRMED: "Booking confirmed successfully",
    REJECTED: "Booking rejected successfully",
    CANNOT_UPDATE: "Only pending bookings can be confirmed or rejected",
        INVALID_STATUS: "Invalid booking status",
  },
} as const;
