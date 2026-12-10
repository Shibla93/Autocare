import {
  findBookingById,
  markBookingCompleted,
} from "../repositories/booking.repository";
import {
  createJobCard,
  findJobCardByBooking,
  findJobCardsByMechanic,
  moveJobCardStatus,
} from "../repositories/jobcard.repository";
import {
  findMechanicById,
  findMechanics,
} from "../repositories/user.repository";
import type { IBooking } from "../models/booking.model";
import type { IJobCard } from "../models/jobcard.model";
import type { IUser } from "../models/user.model";
import { MESSAGES } from "../constants/messages";

interface AssignMechanicData {
  bookingId: string;
  mechanicId: string;
  workDescription?: string;
  laborChargePaise?: number;
}

export const getMechanics = async (): Promise<IUser[]> => {
  return await findMechanics();
};

export const assignMechanic = async (
  data: AssignMechanicData
): Promise<IJobCard> => {
  const booking = await findBookingById(data.bookingId);

  if (!booking) {
    throw new Error(MESSAGES.BOOKING.NOT_FOUND);
  }

  if (booking.status !== "confirmed") {
    throw new Error(MESSAGES.JOBCARD.BOOKING_NOT_CONFIRMED);
  }

  const mechanic = await findMechanicById(data.mechanicId);

  if (!mechanic) {
    throw new Error(MESSAGES.JOBCARD.MECHANIC_NOT_FOUND);
  }

  const existing = await findJobCardByBooking(booking._id as IBooking["_id"]);

  if (existing) {
    throw new Error(MESSAGES.JOBCARD.ALREADY_ASSIGNED);
  }

  try {
    return await createJobCard({
      booking: booking._id as IJobCard["booking"],
      mechanic: mechanic._id as IJobCard["mechanic"],
      workDescription: data.workDescription ?? "",
      laborChargePaise: data.laborChargePaise ?? 0,
    });
  } catch (error) {
    // Two admins assigning at the same moment: the unique index rejects the second
    if ((error as { code?: number }).code === 11000) {
      throw new Error(MESSAGES.JOBCARD.ALREADY_ASSIGNED);
    }
    throw error;
  }
};

export const getMyJobs = async (mechanicId: string): Promise<IJobCard[]> => {
  return await findJobCardsByMechanic(mechanicId);
};

export const updateJobStatus = async (
  jobCardId: string,
  mechanicId: string,
  target: "inProgress" | "completed",
  mechanicNotes?: string
): Promise<IJobCard> => {
  const from = target === "inProgress" ? "assigned" : "inProgress";

  const job = await moveJobCardStatus(
    jobCardId,
    mechanicId,
    from,
    target,
    mechanicNotes
  );

  if (!job) {
    throw new Error(MESSAGES.JOBCARD.INVALID_TRANSITION);
  }

  if (target === "completed") {
    await markBookingCompleted(job.booking);
  }

  return job;
};