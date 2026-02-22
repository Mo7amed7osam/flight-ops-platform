import http from "node:http";
import jwt from "jsonwebtoken";
import { Server } from "socket.io";
import { app } from "./app.js";
import { connectDb } from "./config/db.js";
import { env } from "./config/env.js";
import { setSocketServer } from "./services/notification.service.js";

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: env.clientOrigin === "*" ? true : env.clientOrigin,
  },
});

io.use((socket, next) => {
  const token = socket.handshake.auth?.token as string | undefined;
  if (!token) {
    return next(new Error("Unauthorized"));
  }

  try {
    const payload = jwt.verify(token, env.jwtSecret) as { sub: string };
    socket.data.userId = payload.sub;
    next();
  } catch {
    next(new Error("Unauthorized"));
  }
});

io.on("connection", (socket) => {
  const userId = socket.data.userId as string;
  socket.join(`user:${userId}`);

  socket.on("disconnect", () => {
    socket.leave(`user:${userId}`);
  });
});

setSocketServer(io);

async function bootstrap(): Promise<void> {
  await connectDb();
  server.listen(env.port, env.host, () => {
    // eslint-disable-next-line no-console
    console.log(`API listening on http://${env.host}:${env.port}`);
  });
}

bootstrap().catch((error) => {
  // eslint-disable-next-line no-console
  console.error("Failed to bootstrap server", error);
  process.exit(1);
});
