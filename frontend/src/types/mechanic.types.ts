export interface Mechanic {
  id: string;
  username: string;
  email: string;
  mobilenumber: string;
  role: "MECHANIC";
}

export interface CreateMechanicData {
  username: string;
  email: string;
  password: string;
  mobilenumber: string;
}

export interface CreateMechanicResponse {
  success: boolean;
  message: string;
  data: Mechanic;
}