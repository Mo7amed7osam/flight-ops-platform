import cors from "cors";
import express from "express";
import morgan from "morgan";
import { env } from "./config/env.js";
import authRoutes from "./routes/auth.routes.js";
import commonRoutes from "./routes/common.routes.js";
import flightsRoutes from "./routes/flights.routes.js";
import providerRoutes from "./routes/provider.routes.js";
import requestsRoutes from "./routes/requests.routes.js";
import supervisorRoutes from "./routes/supervisor.routes.js";
import { HttpError } from "./utils/httpError.js";

export const app = express();

app.use(
  cors({
    origin: env.clientOrigin === "*" ? true : env.clientOrigin,
  }),
);
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));

app.get("/health", (_req, res) => res.json({ ok: true }));

app.use("/api/auth", authRoutes);
app.use("/api/flights", flightsRoutes);
app.use("/api/requests", requestsRoutes);
app.use("/api/provider", providerRoutes);
app.use("/api/supervisor", supervisorRoutes);
app.use("/api/common", commonRoutes);

app.use((_req, _res, next) => {
  next(new HttpError(404, "Route not found"));
});

app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  const statusCode = err instanceof HttpError ? err.statusCode : 500;
  const message = err instanceof Error ? err.message : "Internal server error";
  res.status(statusCode).json({ error: message });
});
