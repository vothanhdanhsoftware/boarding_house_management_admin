import type { User } from "./user";

export interface LoginRequest {
  email: string;
  password: string;
}

export interface UpdatePasswordCommand {
  currentPassword: string;
  newPassword: string;
}

export interface LoginResponse {
  user: User;
  access_token: string;
  permissions: string[];
}
