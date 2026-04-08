import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import { config } from "./lib/config";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler";
import authRouter from "./routes/auth";
import productsRouter from "./routes/products";
import uploadRouter from "./routes/upload";
import ordersRouter from "./routes/orders";

const app = express();

app.disable("x-powered-by");
app.set("trust proxy", 1);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
    contentSecurityPolicy: false,
  })
);
app.use(
  cors({
    origin: config.frontendUrl,
    credentials: true,
  })
);
app.use(express.json({ limit: "256kb" }));
app.use(cookieParser(config.cookieSecret));

// Serve uploaded images
app.use(
  "/uploads",
  express.static(config.uploadsDir, {
    maxAge: "7d",
    index: false,
    dotfiles: "deny",
  })
);

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.use("/api/admin", authRouter);
app.use("/api/products", productsRouter);
app.use("/api/upload", uploadRouter);
app.use("/api/orders", ordersRouter);

app.use("/api", notFoundHandler);
app.use(errorHandler);

app.listen(config.port, () => {
  console.log(`[manon-backend] listening on http://localhost:${config.port}`);
});
