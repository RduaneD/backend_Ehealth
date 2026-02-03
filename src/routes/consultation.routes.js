import { Router } from "express";
import auth from "../middlewares/auth.middleware.js";

import {
  createConsultation,
  getMyConsultations,
  getConsultationDetail,
  sendMessage,
  addRecommendation,
  removeRecommendation,
} from "../controllers/consultation.controller.js";

const router = Router();

/* =====================
   CONSULTATION
===================== */
router.post("/", auth, createConsultation);
router.get("/", auth, getMyConsultations);
router.get("/:id", auth, getConsultationDetail);

/* =====================
   CHAT
===================== */
router.post("/:id/messages", auth, sendMessage);

/* =====================
   RECOMMENDATION (ADMIN)
===================== */
router.post("/:id/recommendations", auth, addRecommendation);
router.delete(
  "/:id/recommendations/:recId",
  auth,
  removeRecommendation
);

export default router;
