import type { User } from "./user";

export interface LoginRequest {
  email: string;
  password: string;
}

export interface UpdatePassword {
  currentPassword: string;
  newPassword: string;
}

export interface ChangePasswordForm
  extends UpdatePassword {
  confirmPassword: string;
}
export interface LoginResponse {
  user: User;
  access_token: string;
  permissions: string[];
}
