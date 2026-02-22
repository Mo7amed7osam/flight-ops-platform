import type { FilterQuery } from "mongoose";
import mongoose from "mongoose";
import type { Request, Response } from "express";
import { ComplaintModel } from "../models/Complaint.js";
import { ServiceRequestModel } from "../models/ServiceRequest.js";
import { emitRequestUpdated, notifyUser } from "../services/notification.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { HttpError } from "../utils/httpError.js";

function providerFilter(req: Request): FilterQuery<any> {
  if (!req.user) return { _id: null };

  const filter: FilterQuery<any> = {
    status: { $in: ["PENDING", "RECEIVED", "IN_PROGRESS", "ON_SITE"] },
  };

  if (req.user.location) filter.location = req.user.location;
  if (req.user.company) filter.company = req.user.company;
  if (req.user.serviceFunction) filter.serviceFunction = req.user.serviceFunction;

  return filter;
}

export const listProviderQueue = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new HttpError(401, "Unauthorized");

  const requests = await ServiceRequestModel.find(providerFilter(req))
    .populate("flightId", "flightNo aircraftType location")
    .sort({ createdAt: -1 });

  res.json({ requests });
});

export const acknowledgeRequest = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new HttpError(401, "Unauthorized");

  const requestDoc = await ServiceRequestModel.findById(req.params.requestId);
  if (!requestDoc) throw new HttpError(404, "Request not found");

  if (requestDoc.status !== "PENDING") {
    throw new HttpError(400, "Only pending requests can be acknowledged");
  }

  requestDoc.status = "RECEIVED";
  requestDoc.providerId = new mongoose.Types.ObjectId(req.user.id);
  requestDoc.timeline.receivedAt = new Date();
  await requestDoc.save();

  await notifyUser(String(requestDoc.trcUserId), {
    title: "Service Request Acknowledged",
    message: `${requestDoc.serviceType} is received by the provider`,
    requestId: String(requestDoc._id),
  });

  emitRequestUpdated(String(requestDoc._id));
  res.json({ request: requestDoc });
});

export const updateRequestStatus = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new HttpError(401, "Unauthorized");

  const { status } = req.body as { status: "IN_PROGRESS" | "ON_SITE" | "COMPLETED" | "RECEIVED" };
  if (!status) throw new HttpError(400, "status is required");

  const requestDoc = await ServiceRequestModel.findById(req.params.requestId);
  if (!requestDoc) throw new HttpError(404, "Request not found");

  if (requestDoc.providerId && String(requestDoc.providerId) !== req.user.id) {
    throw new HttpError(403, "Request is assigned to another provider");
  }

  requestDoc.providerId = new mongoose.Types.ObjectId(req.user.id);
  requestDoc.status = status;

  if (status === "RECEIVED") requestDoc.timeline.receivedAt = requestDoc.timeline.receivedAt ?? new Date();
  if (status === "IN_PROGRESS") requestDoc.timeline.startedAt = new Date();
  if (status === "ON_SITE") requestDoc.timeline.onSiteAt = new Date();
  if (status === "COMPLETED") requestDoc.timeline.completedAt = new Date();

  await requestDoc.save();

  await notifyUser(String(requestDoc.trcUserId), {
    title: "Service Status Updated",
    message: `${requestDoc.serviceType} is now ${status.replace("_", " ")}`,
    requestId: String(requestDoc._id),
  });

  emitRequestUpdated(String(requestDoc._id));
  res.json({ request: requestDoc });
});

export const listComplaints = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new HttpError(401, "Unauthorized");

  const complaints = await ComplaintModel.find({ providerId: req.user.id }).sort({ createdAt: -1 });
  res.json({ complaints });
});

export const respondToComplaint = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new HttpError(401, "Unauthorized");

  const { response } = req.body;
  if (!response) throw new HttpError(400, "response is required");

  const complaint = await ComplaintModel.findOne({ _id: req.params.complaintId, providerId: req.user.id });
  if (!complaint) throw new HttpError(404, "Complaint not found");

  complaint.response = response;
  complaint.status = "RESOLVED";
  await complaint.save();

  await notifyUser(String(complaint.trcUserId), {
    title: "Complaint Response",
    message: response,
    requestId: String(complaint.requestId),
  });

  res.json({ complaint });
});
