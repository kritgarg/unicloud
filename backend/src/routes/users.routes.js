import { Router } from "express";
import {
  checkUsername,
  getUsers,
  postOnboardUser,
} from "../controllers/users.controller.js";

const router = Router();
router.get("/check-username", checkUsername);
router.get("/", getUsers);
router.post("/onboard", postOnboardUser);

export default router;
