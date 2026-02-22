import type { Server } from "socket.io";
import { NotificationModel } from "../models/Notification.js";

let ioRef: Server | null = null;

export function setSocketServer(io: Server): void {
  ioRef = io;
}

export async function notifyUser(userId: string, payload: { title: string; message: string; requestId?: string }): Promise<void> {
  await NotificationModel.create({
    userId,
    title: payload.title,
    message: payload.message,
    requestId: payload.requestId,
  });

  if (ioRef) {
    ioRef.to(`user:${userId}`).emit("notification:new", payload);
  }
}

export function emitRequestUpdated(requestId: string): void {
  if (ioRef) {
    ioRef.emit("request:updated", { requestId });
  }
}
