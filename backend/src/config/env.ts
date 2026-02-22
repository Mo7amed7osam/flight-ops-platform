import dotenv from "dotenv";

dotenv.config();

export const env = {
  port: Number(process.env.PORT ?? 4000),
  host: process.env.HOST ?? "0.0.0.0",
  mongoUri: process.env.MONGO_URI ?? "",
  jwtSecret: process.env.JWT_SECRET ?? "",
  clientOrigin: process.env.CLIENT_ORIGIN ?? "*",
};

if (!env.mongoUri || !env.jwtSecret) {
  throw new Error("Missing required environment values: MONGO_URI or JWT_SECRET");
}
