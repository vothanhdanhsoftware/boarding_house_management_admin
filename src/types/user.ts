export const RoleType = {
    SUPER_ADMIN: "SUPER_ADMIN",
    MANAGER: "MANAGER",
    STAFF: "STAFF",
    TENANT: "TENANT",
} as const;

export type RoleType = (typeof RoleType)[keyof typeof RoleType];

export const UserStatus = {
    ACTIVE: true,
    INACTIVE: false,
} as const;

export const UserStatusLabel = {
    ACTIVE: "Hoạt động",
    INACTIVE: "Ngừng hoạt động",
} as const;

export type UserStatus = (typeof UserStatus)[keyof typeof UserStatus];

export interface User {
    id: number;
    email: string;
    phone: string;
    username: string;
    profile: Profile;
    avatarUrl: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
    userRoles: UserRole[];
    roles?: string[];
}

export interface Profile {
    lastName: string;
    firstName: string;
}

export interface UserRole {
    id: number;
    role: {
        name: string;
        description: {
            label: string;
        }
    }
}

export interface GetUsersQuery {
    page: number;
    limit: number;
    search?: string;
    isActive?: boolean;
    roleName?: string;
}

export interface GetProfileQuery {
    id: number;
}

export interface UpdateUserProfileCommand {
    email: string;
    phone: string;
}

export interface UpdatePasswordCommand {
    currentPassword: string;
    newPassword: string;
}
