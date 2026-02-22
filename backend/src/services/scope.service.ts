import type { FilterQuery } from "mongoose";
import type { ServiceRequestDocument } from "../models/ServiceRequest.js";
import type { SupervisorLevel, SupervisorScope, UserRole } from "../types/domain.js";

interface SupervisorScopeInput {
  role: UserRole;
  supervisorLevel?: SupervisorLevel;
  supervisorScope?: SupervisorScope;
}

export function buildSupervisorScopeFilter(user: SupervisorScopeInput):
  | FilterQuery<ServiceRequestDocument>
  | null {
  if (user.role !== "SUPERVISOR") return null;

  if (user.supervisorLevel === "GLOBAL") {
    return {};
  }

  const scope = user.supervisorScope;
  if (!scope) return { _id: null };

  const conditions: FilterQuery<ServiceRequestDocument>[] = [];

  if (user.supervisorLevel === "LOCATION" && scope.locations.length) {
    conditions.push({ location: { $in: scope.locations } });
  }

  if (user.supervisorLevel === "FUNCTION" && scope.functions.length) {
    conditions.push({ serviceFunction: { $in: scope.functions } });
  }

  if (user.supervisorLevel === "COMPANY" && scope.companies.length) {
    conditions.push({ company: { $in: scope.companies } });
  }

  if (!conditions.length) return { _id: null };

  return { $and: conditions };
}
