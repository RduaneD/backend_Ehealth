import { Router } from "express";
import auth from "../middlewares/auth.middleware.js";
import { role } from "../middlewares/role.middleware.js";
import {
  getMedicines,
  createMedicine,
} from "../controllers/medicine.controller.js";

const router = Router();

router.get("/", getMedicines);
router.post("/", auth, role(["ADMIN"]), createMedicine);

export default router;
