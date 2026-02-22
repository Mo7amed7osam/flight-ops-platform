import { Router } from "express";
import {
  cancelPendingRequest,
  createServiceRequest,
  listMyRequests,
  repeatServiceRequest,
  submitComplaint,
} from "../controllers/request.controller.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();

router.use(requireAuth, requireRole("TRC"));
router.get("/", listMyRequests);
router.post("/", createServiceRequest);
router.post("/:requestId/repeat", repeatServiceRequest);
router.patch("/:requestId/cancel", cancelPendingRequest);
router.post("/complaints", submitComplaint);

export default router;
