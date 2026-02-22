export type UserRole = "TRC" | "PROVIDER" | "SUPERVISOR";

export type SupervisorLevel = "LOCATION" | "FUNCTION" | "COMPANY" | "GLOBAL";

export type RequestStatus =
  | "PENDING"
  | "RECEIVED"
  | "IN_PROGRESS"
  | "ON_SITE"
  | "COMPLETED"
  | "CANCELLED";

export interface SupervisorScope {
  locations: string[];
  functions: string[];
  companies: string[];
}
