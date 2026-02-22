import mongoose, { Schema } from "mongoose";
import type { RequestStatus } from "../types/domain.js";

export interface ServiceTimeline {
  requestedAt: Date;
  receivedAt?: Date;
  startedAt?: Date;
  onSiteAt?: Date;
  completedAt?: Date;
}

export interface ServiceRequestDocument {
  _id: mongoose.Types.ObjectId;
  flightId: mongoose.Types.ObjectId;
  trcUserId: mongoose.Types.ObjectId;
  providerId?: mongoose.Types.ObjectId;
  serviceType: string;
  notes?: string;
  location: string;
  company: string;
  serviceFunction: string;
  status: RequestStatus;
  attemptNo: number;
  parentRequestId?: mongoose.Types.ObjectId;
  timeline: ServiceTimeline;
  cancellationReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

const timelineSchema = new Schema<ServiceTimeline>(
  {
    requestedAt: { type: Date, required: true },
    receivedAt: Date,
    startedAt: Date,
    onSiteAt: Date,
    completedAt: Date,
  },
  { _id: false },
);

const serviceRequestSchema = new Schema<ServiceRequestDocument>(
  {
    flightId: { type: Schema.Types.ObjectId, ref: "Flight", required: true, index: true },
    trcUserId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    providerId: { type: Schema.Types.ObjectId, ref: "User" },
    serviceType: { type: String, required: true },
    notes: String,
    location: { type: String, required: true, index: true },
    company: { type: String, required: true, index: true },
    serviceFunction: { type: String, required: true, index: true },
    status: {
      type: String,
      enum: ["PENDING", "RECEIVED", "IN_PROGRESS", "ON_SITE", "COMPLETED", "CANCELLED"],
      default: "PENDING",
      index: true,
    },
    attemptNo: { type: Number, required: true, default: 1 },
    parentRequestId: { type: Schema.Types.ObjectId, ref: "ServiceRequest" },
    timeline: { type: timelineSchema, required: true },
    cancellationReason: String,
  },
  { timestamps: true },
);

serviceRequestSchema.index({ trcUserId: 1, serviceType: 1, createdAt: -1 });
serviceRequestSchema.index({ location: 1, serviceFunction: 1, company: 1, status: 1 });

export const ServiceRequestModel = mongoose.model<ServiceRequestDocument>("ServiceRequest", serviceRequestSchema);
