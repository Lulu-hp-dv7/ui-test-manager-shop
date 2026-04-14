import type { UserRole } from "./user.types";

export interface CompanyResponse {
    id:                 string;
    name:               string;
    registrationNumber: string;
    address:            string;
    createdAt:          string;
}

export interface AdminInfo {
    id:        string;
    firstName: string;
    lastName:  string;
    email:     string;
    role:      UserRole;
}

export interface CompanyWithAdminResponse {
    companyId:          string;
    companyName:        string;
    registrationNumber: string;
    address:            string;
    companyCreatedAt:   string;
    admin:              AdminInfo;
}

export interface CompanyStatsResponse {
    activeUsers:    number;
    totalUsers:     number;
    activeProducts: number;
}

export interface CreateCompanyWithAdminRequest {
    name:               string;
    registrationNumber: string;
    address:            string;
    adminFirstName:     string;
    adminLastName:      string;
    adminEmail:         string;
    adminPassword:      string;
}

export interface UpdateCompanyRequest {
    name?:               string;
    registrationNumber?: string;
    address?:            string;
}