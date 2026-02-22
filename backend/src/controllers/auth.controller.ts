import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type { Request, Response } from "express";
import { env } from "../config/env.js";
import { UserModel } from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { HttpError } from "../utils/httpError.js";

function signToken(userId: string): string {
  return jwt.sign({ sub: userId }, env.jwtSecret, { expiresIn: "12h" });
}

export const register = asyncHandler(async (req: Request, res: Response) => {
  const { name, email, password, role, location, company, serviceFunction, supervisorLevel, supervisorScope } = req.body;

  if (!name || !email || !password || !role) {
    throw new HttpError(400, "name, email, password and role are required");
  }

  const exists = await UserModel.findOne({ email: String(email).toLowerCase() });
  if (exists) {
    throw new HttpError(409, "Email already exists");
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const user = await UserModel.create({
    name,
    email,
    passwordHash,
    role,
    location,
    company,
    serviceFunction,
    supervisorLevel,
    supervisorScope,
  });

  res.status(201).json({
    token: signToken(String(user._id)),
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      location: user.location,
      company: user.company,
      serviceFunction: user.serviceFunction,
      supervisorLevel: user.supervisorLevel,
      supervisorScope: user.supervisorScope,
    },
  });
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new HttpError(400, "email and password are required");
  }

  const user = await UserModel.findOne({ email: String(email).toLowerCase() });
  if (!user) {
    throw new HttpError(401, "Invalid credentials");
  }

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) {
    throw new HttpError(401, "Invalid credentials");
  }

  res.json({
    token: signToken(String(user._id)),
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      location: user.location,
      company: user.company,
      serviceFunction: user.serviceFunction,
      supervisorLevel: user.supervisorLevel,
      supervisorScope: user.supervisorScope,
    },
  });
});

export const me = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new HttpError(401, "Unauthorized");
  const user = await UserModel.findById(req.user.id).select("-passwordHash");
  if (!user) throw new HttpError(404, "User not found");

  res.json({ user });
});
