export type UserRole =
    | "SUPER_ADMIN"
    | "ADMIN"
    | "INVENTORY_MANAGER"
    | "SALES_MANAGER"
    | "SELLER"
    | "AUDITOR";

export type Role = UserRole
export interface UserResponse {
    id:        string;
    firstName: string;
    lastName:  string;
    email:     string;
    role:      UserRole;
    companyId: string;
    active:    boolean;
    createdAt: string;
}

export interface CreateUserRequest {
    firstName: string;
    lastName:  string;
    email:     string;
    password:  string;
    role:      UserRole;
}

export interface UpdateUserRequest {
    firstName?: string;
    lastName?:  string;
    email?:     string;
    password?:  string;
    role?:      UserRole;
}