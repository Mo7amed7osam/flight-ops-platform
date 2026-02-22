import mongoose, { Schema } from "mongoose";
import type { SupervisorLevel, SupervisorScope, UserRole } from "../types/domain.js";

export interface UserDocument {
  _id: mongoose.Types.ObjectId;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  location?: string;
  company?: string;
  serviceFunction?: string;
  supervisorLevel?: SupervisorLevel;
  supervisorScope?: SupervisorScope;
  createdAt: Date;
  updatedAt: Date;
}

const supervisorScopeSchema = new Schema<SupervisorScope>(
  {
    locations: { type: [String], default: [] },
    functions: { type: [String], default: [] },
    companies: { type: [String], default: [] },
  },
  { _id: false },
);

const userSchema = new Schema<UserDocument>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["TRC", "PROVIDER", "SUPERVISOR"], required: true },
    location: String,
    company: String,
    serviceFunction: String,
    supervisorLevel: { type: String, enum: ["LOCATION", "FUNCTION", "COMPANY", "GLOBAL"] },
    supervisorScope: supervisorScopeSchema,
  },
  { timestamps: true },
);

export const UserModel = mongoose.model<UserDocument>("User", userSchema);
