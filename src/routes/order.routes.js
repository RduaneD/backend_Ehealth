import { Router } from "express";
import auth from "../middlewares/auth.middleware.js";
import admin from "../middlewares/admin.middleware.js";
import {
  createOrder,
  getMyOrders,
  getAllOrders,
  getOrderDetail,      // ✅ SESUAI EXPORT
  updateOrderStatus,
} from "../controllers/order.controller.js";

const router = Router();

/* =====================
   USER
===================== */
router.post("/", auth, createOrder);
router.get("/my", auth, getMyOrders);

/* =====================
   ADMIN
===================== */
router.get("/", auth, admin, getAllOrders);
router.get("/:id", auth, admin, getOrderDetail); // ✅ FIX
router.patch("/:id/status", auth, admin, updateOrderStatus);

export default router;
