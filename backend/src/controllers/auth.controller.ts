import { Request, Response } from "express";
import { AuthService } from "../services/auth.service";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiResponse } from "../utils/ApiResponse";

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
};

export const signup = asyncHandler(async (req: Request, res: Response) => {
  const result = await AuthService.signup(req.body);
  res.cookie("token", result.token, cookieOptions);
  res.status(201).json(new ApiResponse(201, result, "User registered successfully"));
});

export const loginUser = asyncHandler(async (req: Request, res: Response) => {
  const result = await AuthService.login(req.body);
  res.cookie("token", result.token, cookieOptions);
  res.status(200).json(new ApiResponse(200, result, "Login successful"));
});

export const logoutUser = asyncHandler(async (_req: Request, res: Response) => {
  res.clearCookie("token", cookieOptions);
  res.status(200).json(new ApiResponse(200, null, "Logged out successfully"));
});

export const getUserInfo = asyncHandler(async (req: Request, res: Response) => {
  const user = await AuthService.getUserProfile(req.user._id);
  res.status(200).json(new ApiResponse(200, user, "User details fetched successfully"));
});
