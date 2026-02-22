import { Router } from "express";
import { complaintReport, listScopedRequests, performanceReport } from "../controllers/supervisor.controller.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();

router.use(requireAuth, requireRole("SUPERVISOR"));
router.get("/requests", listScopedRequests);
router.get("/reports/performance", performanceReport);
router.get("/reports/complaints", complaintReport);

export default router;
