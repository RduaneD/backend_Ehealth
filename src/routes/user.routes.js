import express from "express";
import { getUsers } from "../controllers/user.controller.js";
import auth from "../middlewares/auth.middleware.js";
import { role } from "../middlewares/role.middleware.js";

const router = express.Router();
router.get("/", auth, role(["ADMIN"]), getUsers);

export default router;
