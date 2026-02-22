import type { Request, Response } from "express";
import { AircraftModel } from "../models/Aircraft.js";
import { FlightModel } from "../models/Flight.js";
import { flightTrackingProvider } from "../services/flightradar.adapter.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { HttpError } from "../utils/httpError.js";

export const createFlight = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new HttpError(401, "Unauthorized");

  const {
    flightNo,
    aircraftCode,
    aircraftType,
    origin,
    destination,
    location,
    stand,
    company,
    status,
    etd,
    eta,
  } = req.body;

  if (!flightNo || !aircraftCode || !aircraftType || !origin || !destination || !location || !stand || !company || !status) {
    throw new HttpError(400, "Missing required flight details");
  }

  const code = String(aircraftCode).toUpperCase();
  const normalizedStand = String(stand).toUpperCase().trim();
  if (!/^[A-Z0-9]{3}$/.test(normalizedStand)) {
    throw new HttpError(400, "Stand must be exactly 3 letters or numbers");
  }

  const aircraft = await AircraftModel.findOne({ code, baseLocation: "CAI", active: true });

  const flight = await FlightModel.create({
    trcUserId: req.user.id,
    flightNo,
    aircraftCode: code,
    aircraftModel: aircraft?.model,
    aircraftType,
    origin,
    destination,
    location,
    stand: normalizedStand,
    company,
    status,
    etd,
    eta,
  });

  res.status(201).json({ flight });
});

export const listMyFlights = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new HttpError(401, "Unauthorized");

  const flights = await FlightModel.find({ trcUserId: req.user.id }).sort({ createdAt: -1 });
  res.json({ flights });
});

export const getFlightById = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new HttpError(401, "Unauthorized");

  const flight = await FlightModel.findOne({ _id: req.params.flightId, trcUserId: req.user.id });
  if (!flight) throw new HttpError(404, "Flight not found");

  res.json({ flight });
});

export const getFlightLiveStatus = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new HttpError(401, "Unauthorized");

  const flight = await FlightModel.findOne({ _id: req.params.flightId, trcUserId: req.user.id });
  if (!flight) throw new HttpError(404, "Flight not found");

  const tracking = await flightTrackingProvider.getLiveFlightStatus(flight.flightNo);
  res.json({ tracking });
});
