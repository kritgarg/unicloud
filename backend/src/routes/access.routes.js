import { Router } from "express";
import {
  getNodes,
  getAccessRequests,
  postAccessRequest,
  patchAccessDecision,
} from "../controllers/access.controller.js";

const router = Router();
router.get("/nodes", getNodes);
router.get("/requests", getAccessRequests);
router.post("/requests", postAccessRequest);
router.patch("/requests/:id/decision", patchAccessDecision);

export default router;
