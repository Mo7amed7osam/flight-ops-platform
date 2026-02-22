import axios from "axios";
import type {
  AppNotification,
  AuthPayload,
  Complaint,
  Flight,
  PerformanceReport,
  ServiceRequest,
  UserRole,
} from "../types/domain";
import { API_BASE_URL } from "./networkConfig";

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 12000,
});

let authToken: string | null = null;

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  location?: string;
  company?: string;
  serviceFunction?: string;
  supervisorLevel?: "LOCATION" | "FUNCTION" | "COMPANY" | "GLOBAL";
  supervisorScope?: {
    locations: string[];
    functions: string[];
    companies: string[];
  };
}

export function setAuthToken(token: string | null): void {
  authToken = token;
}

api.interceptors.request.use((config) => {
  if (authToken) {
    config.headers.Authorization = `Bearer ${authToken}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error)) {
      if (!error.response) {
        return Promise.reject(
          new Error(
            `Cannot reach API (${API_BASE_URL}). Ensure backend is running and the phone is on the same Wi-Fi as your computer.`,
          ),
        );
      }

      const serverMessage =
        typeof error.response.data === "object" &&
        error.response.data !== null &&
        "error" in error.response.data &&
        typeof (error.response.data as { error?: unknown }).error === "string"
          ? (error.response.data as { error: string }).error
          : error.message;

      return Promise.reject(new Error(serverMessage));
    }

    return Promise.reject(error);
  },
);

export async function login(email: string, password: string): Promise<AuthPayload> {
  const { data } = await api.post<AuthPayload>("/auth/login", { email, password });
  return data;
}

export async function register(payload: RegisterInput): Promise<AuthPayload> {
  const { data } = await api.post<AuthPayload>("/auth/register", payload);
  return data;
}

export async function fetchFlights(): Promise<Flight[]> {
  const { data } = await api.get<{ flights: Flight[] }>("/flights");
  return data.flights;
}

export async function createFlight(payload: Omit<Flight, "_id" | "aircraftModel"> & { etd?: string; eta?: string }): Promise<Flight> {
  const { data } = await api.post<{ flight: Flight }>("/flights", payload);
  return data.flight;
}

export async function fetchRequests(): Promise<ServiceRequest[]> {
  const { data } = await api.get<{ requests: ServiceRequest[] }>("/requests");
  return data.requests;
}

export async function createRequest(payload: {
  flightId: string;
  serviceType: string;
  serviceFunction: string;
  notes?: string;
}): Promise<ServiceRequest> {
  const { data } = await api.post<{ request: ServiceRequest }>("/requests", payload);
  return data.request;
}

export async function repeatRequest(requestId: string, notes?: string): Promise<ServiceRequest> {
  const { data } = await api.post<{ request: ServiceRequest }>(`/requests/${requestId}/repeat`, { notes });
  return data.request;
}

export async function cancelRequest(requestId: string, reason?: string): Promise<ServiceRequest> {
  const { data } = await api.patch<{ request: ServiceRequest }>(`/requests/${requestId}/cancel`, { reason });
  return data.request;
}

export async function submitComplaint(requestId: string, message: string): Promise<Complaint> {
  const { data } = await api.post<{ complaint: Complaint }>("/requests/complaints", { requestId, message });
  return data.complaint;
}

export async function fetchProviderQueue(): Promise<ServiceRequest[]> {
  const { data } = await api.get<{ requests: ServiceRequest[] }>("/provider/queue");
  return data.requests;
}

export async function acknowledgeRequest(requestId: string): Promise<ServiceRequest> {
  const { data } = await api.patch<{ request: ServiceRequest }>(`/provider/requests/${requestId}/acknowledge`);
  return data.request;
}

export async function updateRequestStatus(requestId: string, status: "RECEIVED" | "IN_PROGRESS" | "ON_SITE" | "COMPLETED") {
  const { data } = await api.patch<{ request: ServiceRequest }>(`/provider/requests/${requestId}/status`, { status });
  return data.request;
}

export async function fetchProviderComplaints(): Promise<Complaint[]> {
  const { data } = await api.get<{ complaints: Complaint[] }>("/provider/complaints");
  return data.complaints;
}

export async function respondToComplaint(complaintId: string, response: string): Promise<Complaint> {
  const { data } = await api.patch<{ complaint: Complaint }>(`/provider/complaints/${complaintId}/respond`, { response });
  return data.complaint;
}

export async function fetchSupervisorRequests(status?: string): Promise<ServiceRequest[]> {
  const { data } = await api.get<{ requests: ServiceRequest[] }>("/supervisor/requests", {
    params: status ? { status } : undefined,
  });
  return data.requests;
}

export async function fetchPerformanceReport(date?: string): Promise<PerformanceReport> {
  const { data } = await api.get<{ report: PerformanceReport }>("/supervisor/reports/performance", {
    params: date ? { date } : undefined,
  });
  return data.report;
}

export async function fetchNotifications(): Promise<AppNotification[]> {
  const { data } = await api.get<{ notifications: AppNotification[] }>("/common/notifications");
  return data.notifications;
}

export async function markNotificationRead(notificationId: string): Promise<void> {
  await api.patch(`/common/notifications/${notificationId}/read`);
}
