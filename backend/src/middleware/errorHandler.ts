import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { isProd } from "../lib/config";

export class HttpError extends Error {
  status: number;
  expose: boolean;
  constructor(status: number, message: string, expose = true) {
    super(message);
    this.status = status;
    this.expose = expose;
  }
}

export const notFoundHandler = (_req: Request, res: Response): void => {
  res.status(404).json({ error: "Not found" });
};

export const errorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  if (err instanceof ZodError) {
    res.status(400).json({ error: "Invalid request", details: err.flatten() });
    return;
  }

  if (err instanceof HttpError) {
    console.error(`[http ${err.status}]`, err.message);
    res.status(err.status).json({
      error: err.expose ? err.message : "Request failed",
    });
    return;
  }

  if (err instanceof Error) {
    console.error("[error]", err);
    // Never leak internal error messages in production.
    res.status(500).json({
      error: isProd ? "Internal server error" : err.message,
    });
    return;
  }

  console.error("[error] unknown", err);
  res.status(500).json({ error: "Internal server error" });
};
