import { Types } from "mongoose";
import JobCardModel, {
  type IJobCard,
  type JobCardStatus,
} from "../models/jobcard.model";

export const createJobCard = async (
  data: Partial<IJobCard>
): Promise<IJobCard> => {
  return await JobCardModel.create(data);
};

export const findJobCardByBooking = async (
  bookingId: string | Types.ObjectId
): Promise<IJobCard | null> => {
  return await JobCardModel.findOne({ booking: bookingId });
};

export const findJobCardsByMechanic = async (
  mechanicId: string | Types.ObjectId
): Promise<IJobCard[]> => {
  return await JobCardModel.find({ mechanic: mechanicId })
    .populate({
      path: "booking",
      select: "serviceType complaint scheduledAt vehicle customer",
      populate: [
        { path: "vehicle", select: "registrationNumber make model" },
        { path: "customer", select: "username mobilenumber" },
      ],
    })
    .sort({ createdAt: -1 });
};

export const moveJobCardStatus = async (
  jobCardId: string,
  mechanicId: string | Types.ObjectId,
  from: JobCardStatus,
  to: JobCardStatus,
  mechanicNotes?: string
): Promise<IJobCard | null> => {
  const update: { status: JobCardStatus; mechanicNotes?: string } = {
    status: to,
  };

  if (mechanicNotes !== undefined) {
    update.mechanicNotes = mechanicNotes;
  }

  return await JobCardModel.findOneAndUpdate(
    { _id: jobCardId, mechanic: mechanicId, status: from },
    update,
    { new: true }
  );
};
export const findJobCardsByBookingIds = async (
  bookingIds: Types.ObjectId[]
): Promise<IJobCard[]> => {
  return await JobCardModel.find({
    booking: { $in: bookingIds },
  }).populate("mechanic", "username");
};