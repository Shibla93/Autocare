
export type UserRole =
  | "SUPER_ADMIN"
  | "SERVICE_CENTER_ADMIN"
  | "MECHANIC"
  | "CUSTOMER";

export interface User {
  id: string;
  username: string;
  email: string;
  role: UserRole;
}

export interface LoginData {
  email: string;
  password: string;
}
export interface RegisterData {
  username: string;
  email: string;
  password: string;
  mobilenumber: string;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  data: {
    token: string;
    user: User;
  };
  
}
export interface RegisterResponse {
  success: boolean;
  message: string;
  data: {
    id: string;
    username: string;
    email: string;
    mobilenumber: string;
    role: UserRole;
  };
}
