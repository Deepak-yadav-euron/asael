import { Router } from "express";
import {
  sendOtp,
  verifyOtp,
  logout,
  logoutAll,
  getMe,
  validateSendOtp,
  validateVerifyOtp,
} from "../controllers/auth.controller";
import { rateLimit } from "../middlewares/rate-limit.middleware";
import { authenticateUser } from "../middlewares/auth.middleware";
import config from "../config";
import { asyncHandler } from "../utils/asynchandler";

const authRouter: Router = Router();

// Rate limiting middleware for OTP requests
const otpRateLimit = rateLimit(
  config.OTP_RATE_LIMIT_WINDOW_MS,
  config.OTP_RATE_LIMIT_MAX_REQUESTS
);

/**
 * POST /auth/send-otp
 * Send OTP to email or phone number
 */
authRouter.post(
  "/send-otp",
  otpRateLimit,
  validateSendOtp,
  asyncHandler(sendOtp)
);

/**
 * POST /auth/verify-otp
 * Verify OTP for email or phone number
 */
authRouter.post(
  "/verify-otp",
  validateVerifyOtp,
  asyncHandler(verifyOtp)
);

/**
 * POST /auth/logout
 * Logout user (invalidate current session)
 */
authRouter.post("/logout", asyncHandler(logout));

/**
 * POST /auth/logout-all
 * Logout from all devices
 */
authRouter.post(
  "/logout-all",
  asyncHandler(authenticateUser),
  asyncHandler(logoutAll)
);

/**
 * GET /auth/me
 * Get current authenticated user
 */
authRouter.get(
  "/me",
  asyncHandler(authenticateUser),
  asyncHandler(getMe)
);

export default authRouter;

