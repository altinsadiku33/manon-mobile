import crypto from "crypto";
import type { Request, Response } from "express";
import { config, isProd } from "./config";

const COOKIE_NAME = "manon_admin";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

interface SessionPayload {
  sub: "admin";
  exp: number;
}

const base64url = (input: Buffer | string): string =>
  Buffer.from(input)
    .toString("base64")
    .replace(/=+$/, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");

const base64urlDecode = (input: string): Buffer =>
  Buffer.from(input.replace(/-/g, "+").replace(/_/g, "/"), "base64");

const sign = (payload: string): string =>
  base64url(
    crypto.createHmac("sha256", config.cookieSecret).update(payload).digest()
  );

export const createSessionToken = (): string => {
  const payload: SessionPayload = {
    sub: "admin",
    exp: Date.now() + SESSION_TTL_MS,
  };
  const encoded = base64url(JSON.stringify(payload));
  const signature = sign(encoded);
  return `${encoded}.${signature}`;
};

export const verifySessionToken = (token: string | undefined): boolean => {
  if (!token || typeof token !== "string") return false;
  const [encoded, signature] = token.split(".");
  if (!encoded || !signature) return false;

  const expected = sign(encoded);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;

  try {
    const payload = JSON.parse(base64urlDecode(encoded).toString()) as SessionPayload;
    if (payload.sub !== "admin") return false;
    if (typeof payload.exp !== "number" || payload.exp < Date.now()) return false;
    return true;
  } catch {
    return false;
  }
};

export const setSessionCookie = (res: Response): void => {
  res.cookie(COOKIE_NAME, createSessionToken(), {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    maxAge: SESSION_TTL_MS,
    path: "/",
  });
};

export const clearSessionCookie = (res: Response): void => {
  res.clearCookie(COOKIE_NAME, { path: "/" });
};

export const readSessionCookie = (req: Request): string | undefined => {
  const cookies = (req as Request & { cookies?: Record<string, string> }).cookies;
  return cookies?.[COOKIE_NAME];
};

export const verifyAdminPassword = (input: string): boolean => {
  const expected = Buffer.from(config.adminPassword);
  const given = Buffer.from(input ?? "");
  if (expected.length !== given.length) return false;
  return crypto.timingSafeEqual(expected, given);
};
