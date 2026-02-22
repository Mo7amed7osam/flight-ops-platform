import type { UserRole, SupervisorLevel, SupervisorScope } from "./domain.js";

declare global {
  namespace Express {
    interface UserContext {
      id: string;
      role: UserRole;
      name: string;
      location?: string;
      company?: string;
      serviceFunction?: string;
      supervisorLevel?: SupervisorLevel;
      supervisorScope?: SupervisorScope;
    }

    interface Request {
      user?: UserContext;
    }
  }
}

export {};
