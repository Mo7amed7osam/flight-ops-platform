import { Router } from "express";
import {
  aircraftLookup,
  listNotifications,
  markNotificationRead,
  seedCairoAircraft,
} from "../controllers/common.controller.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();

router.get("/aircraft", requireAuth, aircraftLookup);
router.post("/aircraft/seed", requireAuth, requireRole("SUPERVISOR"), seedCairoAircraft);
router.get("/notifications", requireAuth, listNotifications);
router.patch("/notifications/:notificationId/read", requireAuth, markNotificationRead);

export default router;
