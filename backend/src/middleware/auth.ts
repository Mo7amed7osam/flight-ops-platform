import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { UserModel } from "../models/User.js";
import { env } from "../config/env.js";
import { HttpError } from "../utils/httpError.js";

interface TokenPayload {
  sub: string;
}

export async function requireAuth(req: Request, _res: Response, next: NextFunction): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    next(new HttpError(401, "Missing access token"));
    return;
  }

  try {
    const token = authHeader.replace("Bearer ", "");
    const payload = jwt.verify(token, env.jwtSecret) as TokenPayload;
    const user = await UserModel.findById(payload.sub).lean();

    if (!user) {
      next(new HttpError(401, "Invalid token"));
      return;
    }

    req.user = {
      id: String(user._id),
      role: user.role,
      name: user.name,
      location: user.location,
      company: user.company,
      serviceFunction: user.serviceFunction,
      supervisorLevel: user.supervisorLevel,
      supervisorScope: user.supervisorScope,
    };

    next();
  } catch {
    next(new HttpError(401, "Unauthorized"));
  }
}

export function requireRole(...roles: Express.UserContext["role"][]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new HttpError(401, "Unauthorized"));
      return;
    }

    if (!roles.includes(req.user.role)) {
      next(new HttpError(403, "Forbidden"));
      return;
    }

    next();
  };
}
