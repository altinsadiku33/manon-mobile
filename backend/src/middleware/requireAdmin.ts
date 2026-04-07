import type { NextFunction, Request, Response } from "express";
import { readSessionCookie, verifySessionToken } from "../lib/auth";

export const requireAdmin = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const token = readSessionCookie(req);
  if (!verifySessionToken(token)) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  next();
};
