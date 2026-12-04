import { Router } from "express";
import {
  getClusterSummary,
  getNamespaces,
  getNamespaceResources,
} from "../controllers/cluster.controller.js";

const router = Router();
router.get("/summary", getClusterSummary);
router.get("/namespaces", getNamespaces);
router.get("/namespaces/:namespace/resources", getNamespaceResources);

export default router;
