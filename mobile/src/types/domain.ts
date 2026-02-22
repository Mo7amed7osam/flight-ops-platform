export type UserRole = "TRC" | "PROVIDER" | "SUPERVISOR";

export type RequestStatus =
  | "PENDING"
  | "RECEIVED"
  | "IN_PROGRESS"
  | "ON_SITE"
  | "COMPLETED"
  | "CANCELLED";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  location?: string;
  company?: string;
  serviceFunction?: string;
  supervisorLevel?: "LOCATION" | "FUNCTION" | "COMPANY" | "GLOBAL";
}

export interface AuthPayload {
  token: string;
  user: User;
}

export interface Flight {
  _id: string;
  flightNo: string;
  aircraftCode: string;
  aircraftModel?: string;
  aircraftType: string;
  origin: string;
  destination: string;
  location: string;
  stand: string;
  company: string;
  status: "ARRIVAL_ONLY" | "DEPARTURE_ONLY" | "ARRIVAL_AND_DEPARTURE" | "GROUND_SERVICE";
}

export interface ServiceRequest {
  _id: string;
  flightId: Flight | string;
  trcUserId: string;
  providerId?: string;
  serviceType: string;
  serviceFunction: string;
  location: string;
  company: string;
  status: RequestStatus;
  attemptNo: number;
  timeline: {
    requestedAt: string;
    receivedAt?: string;
    startedAt?: string;
    onSiteAt?: string;
    completedAt?: string;
  };
}

export interface Complaint {
  _id: string;
  requestId: string;
  message: string;
  response?: string;
  status: "OPEN" | "RESOLVED";
  createdAt: string;
}

export interface AppNotification {
  _id: string;
  title: string;
  message: string;
  read: boolean;
  requestId?: string;
  createdAt: string;
}

export interface PerformanceReport {
  date: string;
  totals: number;
  completed: number;
  completionRate: number;
  delayed: number;
  onTimePerformance: number;
  complaintCount: number;
  byFunction: Array<{ _id: string; requests: number; completed: number }>;
}
