import path from "path";

const required = (name: string, fallback?: string): string => {
  const value = process.env[name] ?? fallback;
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
};

const adminPassword = required("ADMIN_PASSWORD");
if (adminPassword.length < 8) {
  throw new Error("ADMIN_PASSWORD must be at least 8 characters long");
}

const cookieSecret = required("COOKIE_SECRET");
if (cookieSecret.length < 32) {
  throw new Error("COOKIE_SECRET must be at least 32 characters long");
}

export const config = {
  port: Number(process.env.PORT ?? 4000),
  nodeEnv: process.env.NODE_ENV ?? "development",
  databaseUrl: required("DATABASE_URL"),
  adminPassword,
  cookieSecret,
  frontendUrl: process.env.FRONTEND_URL ?? "http://localhost:3000",
  publicUrl: process.env.PUBLIC_URL ?? "http://localhost:4000",
  // Resolve the uploads directory from the project root, so it works
  // whether we're running via tsx (src/) or compiled (dist/).
  uploadsDir:
    process.env.UPLOADS_DIR ?? path.resolve(process.cwd(), "uploads"),
};

export const isProd = config.nodeEnv === "production";
