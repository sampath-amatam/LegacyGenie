export interface LoginRequest {
  host: string;
  port: number;
  user: string;
  password: string;
  rejectUnauthorized?: boolean;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  username: string | null;
}

export interface User {
  username: string;
  host: string;
}
