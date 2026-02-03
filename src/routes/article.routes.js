import { Router } from "express";
import auth from "../middlewares/auth.middleware.js";
import { role } from "../middlewares/role.middleware.js";
import {
  getArticles,
  getArticleDetail,
  createArticle,
} from "../controllers/article.controller.js";

const router = Router();

router.get("/", getArticles);
router.get("/:id", getArticleDetail); // ✅ WAJIB ADA
router.post("/", auth, role(["ADMIN"]), createArticle);

export default router;
