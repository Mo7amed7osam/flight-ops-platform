import type { Request, Response } from "express";
import { AircraftModel } from "../models/Aircraft.js";
import { NotificationModel } from "../models/Notification.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { HttpError } from "../utils/httpError.js";

export const aircraftLookup = asyncHandler(async (req: Request, res: Response) => {
  const code = String(req.query.code ?? "").toUpperCase();
  if (!code) throw new HttpError(400, "Aircraft code is required");

  const aircraft = await AircraftModel.findOne({ code, baseLocation: "CAI", active: true });
  if (!aircraft) throw new HttpError(404, "Aircraft not found in Cairo base database");

  res.json({ aircraft });
});

export const seedCairoAircraft = asyncHandler(async (_req: Request, res: Response) => {
  const baseline = [
    { code: "SU-GDL", model: "Airbus A320-251N" },
    { code: "SU-GDX", model: "Airbus A220-300" },
    { code: "SU-GFM", model: "Boeing 737-800" },
    { code: "SU-GFA", model: "Boeing 787-9 Dreamliner" },
    { code: "SU-GCK", model: "Airbus A330-300" },
  ];

  await Promise.all(
    baseline.map((item) =>
      AircraftModel.updateOne(
        { code: item.code },
        { $set: { ...item, baseLocation: "CAI", active: true } },
        { upsert: true },
      ),
    ),
  );

  res.json({ inserted: baseline.length });
});

export const listNotifications = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new HttpError(401, "Unauthorized");

  const notifications = await NotificationModel.find({ userId: req.user.id }).sort({ createdAt: -1 }).limit(100);
  res.json({ notifications });
});

export const markNotificationRead = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new HttpError(401, "Unauthorized");

  const notification = await NotificationModel.findOneAndUpdate(
    { _id: req.params.notificationId, userId: req.user.id },
    { read: true },
    { new: true },
  );

  if (!notification) throw new HttpError(404, "Notification not found");

  res.json({ notification });
});
