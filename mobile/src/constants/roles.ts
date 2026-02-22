import type { UserRole } from "../types/domain";

export const ROLE_META: Record<
  UserRole,
  { label: string; tint: string; softTint: string; description: string }
> = {
  TRC: {
    label: "TRC",
    tint: "#1A73E8",
    softTint: "#EAF3FF",
    description: "Flight owner and service requester",
  },
  PROVIDER: {
    label: "Service Provider",
    tint: "#0B9D58",
    softTint: "#EAF9F0",
    description: "Acknowledges and executes requested services",
  },
  SUPERVISOR: {
    label: "Supervisor",
    tint: "#8E44AD",
    softTint: "#F5ECFB",
    description: "Monitors scope and performance reports",
  },
};
