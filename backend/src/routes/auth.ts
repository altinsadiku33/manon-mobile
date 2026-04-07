import { Router } from "express";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import {
  clearSessionCookie,
  setSessionCookie,
  verifyAdminPassword,
} from "../lib/auth";
import { requireAdmin } from "../middleware/requireAdmin";

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many login attempts. Try again later." },
});

const loginSchema = z.object({
  password: z.string().min(1),
});

router.post("/login", loginLimiter, (req, res, next) => {
  try {
    const { password } = loginSchema.parse(req.body);
    if (!verifyAdminPassword(password)) {
      res.status(401).json({ error: "Invalid password" });
      return;
    }
    setSessionCookie(res);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.post("/logout", (_req, res) => {
  clearSessionCookie(res);
  res.json({ ok: true });
});

router.get("/me", requireAdmin, (_req, res) => {
  res.json({ ok: true, user: "admin" });
});

export default router;
