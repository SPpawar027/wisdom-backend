import express from "express";
import authController from "../controllers/auth.controller.js";
import authMiddleware from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { registerSchema } from "../validators/auth.validator.js";
import { loginLimiter } from "../middleware/rateLimiter.js";
const router = express.Router();

router.post("/register", authController.register);
router.post("/login", authController.login);
router.post("/logout", authController.logout);
// router.post("/login", loginLimiter, authController.login);
router.post("/refresh", authController.refresh);
router.get("/me", authMiddleware, authController.me);

export default router;
