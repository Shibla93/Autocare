import api from "./api";
import type {
  GetMyJobsResponse,
  JobStatusResponse,
  UpdateJobStatusData,
} from "../types/jobcard.types";

export const getMyJobs = async (): Promise<GetMyJobsResponse> => {
  const response = await api.get<GetMyJobsResponse>("/mechanic/jobs");

  return response.data;
};

export const updateJobStatus = async (
  jobId: string,
  data: UpdateJobStatusData
): Promise<JobStatusResponse> => {
  const response = await api.patch<JobStatusResponse>(
    `/mechanic/jobs/${jobId}/status`,
    data
  );

  return response.data;
};