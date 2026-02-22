import mongoose, { Schema } from "mongoose";

export interface ComplaintDocument {
  _id: mongoose.Types.ObjectId;
  requestId: mongoose.Types.ObjectId;
  trcUserId: mongoose.Types.ObjectId;
  providerId?: mongoose.Types.ObjectId;
  message: string;
  response?: string;
  status: "OPEN" | "RESOLVED";
  createdAt: Date;
  updatedAt: Date;
}

const complaintSchema = new Schema<ComplaintDocument>(
  {
    requestId: { type: Schema.Types.ObjectId, ref: "ServiceRequest", required: true, index: true },
    trcUserId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    providerId: { type: Schema.Types.ObjectId, ref: "User" },
    message: { type: String, required: true },
    response: String,
    status: { type: String, enum: ["OPEN", "RESOLVED"], default: "OPEN", index: true },
  },
  { timestamps: true },
);

export const ComplaintModel = mongoose.model<ComplaintDocument>("Complaint", complaintSchema);
