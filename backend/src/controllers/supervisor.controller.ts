import type { FilterQuery } from "mongoose";
import type { Request, Response } from "express";
import { ComplaintModel } from "../models/Complaint.js";
import { ServiceRequestModel } from "../models/ServiceRequest.js";
import { buildPerformanceReport } from "../services/report.service.js";
import { buildSupervisorScopeFilter } from "../services/scope.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { HttpError } from "../utils/httpError.js";

function buildRequestFilter(req: Request): FilterQuery<any> {
  if (!req.user) return { _id: null };

  const scopeFilter = buildSupervisorScopeFilter({
    role: "SUPERVISOR",
    supervisorLevel: req.user.supervisorLevel,
    supervisorScope: req.user.supervisorScope,
  });

  const filter: FilterQuery<any> = scopeFilter ?? { _id: null };

  if (req.query.status) {
    filter.status = String(req.query.status);
  }

  return filter;
}

export const listScopedRequests = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new HttpError(401, "Unauthorized");

  const requests = await ServiceRequestModel.find(buildRequestFilter(req))
    .populate("flightId", "flightNo aircraftType location company")
    .populate("providerId", "name")
    .sort({ createdAt: -1 });

  res.json({ requests });
});

export const performanceReport = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new HttpError(401, "Unauthorized");

  const filter = buildRequestFilter(req);
  const report = await buildPerformanceReport(filter, req.query.date ? String(req.query.date) : undefined);

  res.json({ report });
});

export const complaintReport = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new HttpError(401, "Unauthorized");

  const requestFilter = buildRequestFilter(req);
  const requestIds = await ServiceRequestModel.find(requestFilter).select("_id").lean();

  const complaints = await ComplaintModel.find({
    requestId: { $in: requestIds.map((doc) => doc._id) },
  }).sort({ createdAt: -1 });

  res.json({ complaints });
});
