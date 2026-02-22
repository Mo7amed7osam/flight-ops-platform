import dayjs from "dayjs";
import type { Request, Response } from "express";
import { ComplaintModel } from "../models/Complaint.js";
import { FlightModel } from "../models/Flight.js";
import { ServiceRequestModel } from "../models/ServiceRequest.js";
import { UserModel } from "../models/User.js";
import { emitRequestUpdated, notifyUser } from "../services/notification.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { HttpError } from "../utils/httpError.js";

const MAX_REPEAT_ATTEMPTS = 4;
const MIN_REPEAT_INTERVAL_MINUTES = 5;
const MAX_OPEN_REQUESTS_PER_TRC = 20;

function buildProviderQuery(request: { location: string; company: string; serviceFunction: string }) {
  return {
    role: "PROVIDER",
    $or: [{ location: request.location }, { location: { $exists: false } }, { location: "" }],
    $and: [
      {
        $or: [
          { company: request.company },
          { company: { $exists: false } },
          { company: "" },
        ],
      },
      {
        $or: [
          { serviceFunction: request.serviceFunction },
          { serviceFunction: { $exists: false } },
          { serviceFunction: "" },
        ],
      },
    ],
  };
}

export const createServiceRequest = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new HttpError(401, "Unauthorized");

  const { flightId, serviceType, serviceFunction, notes } = req.body;
  if (!flightId || !serviceType || !serviceFunction) {
    throw new HttpError(400, "flightId, serviceType, and serviceFunction are required");
  }

  const flight = await FlightModel.findOne({ _id: flightId, trcUserId: req.user.id });
  if (!flight) {
    throw new HttpError(404, "Flight not found for this TRC user");
  }

  const openCount = await ServiceRequestModel.countDocuments({
    trcUserId: req.user.id,
    status: { $in: ["PENDING", "RECEIVED", "IN_PROGRESS", "ON_SITE"] },
  });

  if (openCount >= MAX_OPEN_REQUESTS_PER_TRC) {
    throw new HttpError(429, "Open request limit reached. Complete or cancel existing requests first.");
  }

  const requestDoc = await ServiceRequestModel.create({
    flightId: flight._id,
    trcUserId: req.user.id,
    serviceType,
    serviceFunction,
    notes,
    location: flight.location,
    company: flight.company,
    status: "PENDING",
    attemptNo: 1,
    timeline: { requestedAt: new Date() },
  });

  const providers = await UserModel.find(buildProviderQuery(requestDoc)).select("_id name").lean();
  await Promise.all(
    providers.map((provider) =>
      notifyUser(String(provider._id), {
        title: "New Service Request",
        message: `${serviceType} requested for flight ${flight.flightNo}`,
        requestId: String(requestDoc._id),
      }),
    ),
  );

  emitRequestUpdated(String(requestDoc._id));
  res.status(201).json({ request: requestDoc });
});

export const repeatServiceRequest = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new HttpError(401, "Unauthorized");

  const original = await ServiceRequestModel.findOne({ _id: req.params.requestId, trcUserId: req.user.id });
  if (!original) {
    throw new HttpError(404, "Original request not found");
  }

  const rootId = original.parentRequestId ? original.parentRequestId : original._id;
  const chain = await ServiceRequestModel.find({
    $or: [{ _id: rootId }, { parentRequestId: rootId }],
  }).sort({ createdAt: 1 });

  const attempts = chain.length;
  if (attempts >= MAX_REPEAT_ATTEMPTS) {
    throw new HttpError(429, `Repeat limit reached (${MAX_REPEAT_ATTEMPTS} max)`);
  }

  const last = chain[chain.length - 1];
  const minNextTime = dayjs(last.createdAt).add(MIN_REPEAT_INTERVAL_MINUTES, "minute");
  if (dayjs().isBefore(minNextTime)) {
    throw new HttpError(429, `Please wait at least ${MIN_REPEAT_INTERVAL_MINUTES} minutes before repeating`);
  }

  const repeated = await ServiceRequestModel.create({
    flightId: original.flightId,
    trcUserId: original.trcUserId,
    serviceType: original.serviceType,
    serviceFunction: original.serviceFunction,
    notes: req.body.notes ?? original.notes,
    location: original.location,
    company: original.company,
    status: "PENDING",
    attemptNo: attempts + 1,
    parentRequestId: rootId,
    timeline: { requestedAt: new Date() },
  });

  const providers = await UserModel.find(buildProviderQuery(repeated)).select("_id").lean();
  await Promise.all(
    providers.map((provider) =>
      notifyUser(String(provider._id), {
        title: "Repeated Service Request",
        message: `${repeated.serviceType} repeated (attempt ${repeated.attemptNo})`,
        requestId: String(repeated._id),
      }),
    ),
  );

  emitRequestUpdated(String(repeated._id));
  res.status(201).json({ request: repeated });
});

export const cancelPendingRequest = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new HttpError(401, "Unauthorized");

  const requestDoc = await ServiceRequestModel.findOne({ _id: req.params.requestId, trcUserId: req.user.id });
  if (!requestDoc) throw new HttpError(404, "Request not found");

  if (requestDoc.status !== "PENDING") {
    throw new HttpError(400, "Only pending requests can be cancelled");
  }

  requestDoc.status = "CANCELLED";
  requestDoc.cancellationReason = req.body.reason ?? "Cancelled by TRC";
  await requestDoc.save();

  emitRequestUpdated(String(requestDoc._id));
  res.json({ request: requestDoc });
});

export const listMyRequests = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new HttpError(401, "Unauthorized");

  const requests = await ServiceRequestModel.find({ trcUserId: req.user.id })
    .populate("flightId", "flightNo aircraftCode aircraftType location")
    .sort({ createdAt: -1 });

  res.json({ requests });
});

export const submitComplaint = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new HttpError(401, "Unauthorized");

  const { requestId, message } = req.body;
  if (!requestId || !message) throw new HttpError(400, "requestId and message are required");

  const requestDoc = await ServiceRequestModel.findOne({ _id: requestId, trcUserId: req.user.id });
  if (!requestDoc) throw new HttpError(404, "Request not found");

  const complaint = await ComplaintModel.create({
    requestId: requestDoc._id,
    trcUserId: req.user.id,
    providerId: requestDoc.providerId,
    message,
  });

  if (requestDoc.providerId) {
    await notifyUser(String(requestDoc.providerId), {
      title: "New Complaint",
      message,
      requestId: String(requestDoc._id),
    });
  }

  res.status(201).json({ complaint });
});
