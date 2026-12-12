export type JobCardStatus = "assigned" | "inProgress" | "completed";

export interface MechanicOption {
  _id: string;
  username: string;
  email: string;
  mobilenumber: string;
}

export interface GetMechanicsResponse {
  success: boolean;
  message: string;
  data: MechanicOption[];
}

export interface AssignMechanicData {
  bookingId: string;
  mechanicId: string;
  workDescription?: string;
  laborChargePaise?: number;
}

export interface JobStatusResponse {
  success: boolean;
  message: string;
  data: {
    _id: string;
    status: JobCardStatus;
  };
}

export interface JobBooking {
  _id: string;
  serviceType: string;
  complaint: string;
  scheduledAt: string;
  vehicle: {
    registrationNumber: string;
    make: string;
    model: string;
  } | null;
  customer: {
    username: string;
    mobilenumber: string;
  } | null;
}

export interface MechanicJob {
  _id: string;
  booking: JobBooking | null;
  status: JobCardStatus;
  workDescription: string;
  mechanicNotes: string;
  laborChargePaise: number;
  createdAt: string;
}

export interface GetMyJobsResponse {
  success: boolean;
  message: string;
  data: MechanicJob[];
}

export interface UpdateJobStatusData {
  status: "inProgress" | "completed";
  mechanicNotes?: string;
}