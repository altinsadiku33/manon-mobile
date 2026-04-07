const required = (name: string, fallback?: string): string => {
  const value = process.env[name] ?? fallback;
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
};

export const config = {
  port: Number(process.env.PORT ?? 4000),
  nodeEnv: process.env.NODE_ENV ?? "development",
  databaseUrl: required("DATABASE_URL"),
  adminPassword: required("ADMIN_PASSWORD"),
  cookieSecret: required("COOKIE_SECRET"),
  frontendUrl: process.env.FRONTEND_URL ?? "http://localhost:3000",
  publicUrl: process.env.PUBLIC_URL ?? "http://localhost:4000",
};

export const isProd = config.nodeEnv === "production";
