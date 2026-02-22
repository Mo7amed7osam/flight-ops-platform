import { Router } from "express";
import { createFlight, getFlightById, getFlightLiveStatus, listMyFlights } from "../controllers/flight.controller.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();

router.use(requireAuth, requireRole("TRC"));
router.post("/", createFlight);
router.get("/", listMyFlights);
router.get("/:flightId", getFlightById);
router.get("/:flightId/live-status", getFlightLiveStatus);

export default router;
