import { Router } from "express";
import clusterRoutes from "./cluster.routes.js";
import usersRoutes from "./users.routes.js";
import accessRoutes from "./access.routes.js";

const router = Router();
router.use("/cluster", clusterRoutes);
router.use("/users", usersRoutes);
router.use("/access", accessRoutes);

export default router;
