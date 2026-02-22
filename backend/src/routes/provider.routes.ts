import { Router } from "express";
import {
  acknowledgeRequest,
  listComplaints,
  listProviderQueue,
  respondToComplaint,
  updateRequestStatus,
} from "../controllers/provider.controller.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();

router.use(requireAuth, requireRole("PROVIDER"));
router.get("/queue", listProviderQueue);
router.patch("/requests/:requestId/acknowledge", acknowledgeRequest);
router.patch("/requests/:requestId/status", updateRequestStatus);
router.get("/complaints", listComplaints);
router.patch("/complaints/:complaintId/respond", respondToComplaint);

export default router;
