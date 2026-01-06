import { NextFunction, Request, Response } from "express";
import { body, validationResult } from "express-validator";
import { BadRequestError } from "../errors/bad-request.error";
import { UnauthorizedError } from "../errors/unauthorized.error";
import { HttpSuccessStatus, sendSuccessResponse } from "../utils/response.util";
import otpService from "../services/otp.service";
import authService from "../services/auth.service";
import { authenticateUser } from "../middlewares/auth.middleware";

/**
 * Send OTP to email or phone
 * POST /auth/send-otp
 */
export const sendOtp = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  // Check validation errors
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new BadRequestError(errors.array()[0].msg);
  }

  const { identifier } = req.body;

  await otpService.sendOtp(identifier);

  sendSuccessResponse({
    res,
    data: {
      message: "OTP sent successfully",
      // DO NOT expose OTP in response
    },
    statusCode: HttpSuccessStatus.OK,
    message: "OTP sent successfully",
  });
};

/**
 * Verify OTP and authenticate user
 * POST /auth/verify-otp
 * Creates user if doesn't exist, returns JWT token
 */
export const verifyOtp = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  // Check validation errors
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new BadRequestError(errors.array()[0].msg);
  }

  const { identifier, otp } = req.body;

  // Verify OTP first
  await otpService.verifyOtp(identifier, otp);

  // Authenticate user (create if new, login if existing)
  const authResult = await authService.authenticateAfterOtp(identifier);

  // Return user data and token
  sendSuccessResponse({
    res,
    data: {
      message: authResult.isNewUser
        ? "Account created and verified successfully"
        : "OTP verified successfully",
      verified: true,
      user: {
        id: authResult.user.id,
        email: authResult.user.email,
        username: authResult.user.username,
        role: authResult.user.role,
        isActive: authResult.user.isActive,
      },
      token: authResult.token,
      isNewUser: authResult.isNewUser,
    },
    statusCode: HttpSuccessStatus.OK,
    message: authResult.isNewUser
      ? "Account created and verified successfully"
      : "OTP verified successfully",
  });
};

/**
 * Validation middleware for send-otp
 */
export const validateSendOtp = [
  body("identifier")
    .trim()
    .notEmpty()
    .withMessage("Identifier (email or phone) is required")
    .isLength({ min: 3, max: 255 })
    .withMessage("Identifier must be between 3 and 255 characters"),
];

/**
 * Validation middleware for verify-otp
 */
export const validateVerifyOtp = [
  body("identifier")
    .trim()
    .notEmpty()
    .withMessage("Identifier (email or phone) is required")
    .isLength({ min: 3, max: 255 })
    .withMessage("Identifier must be between 3 and 255 characters"),
  body("otp")
    .trim()
    .notEmpty()
    .withMessage("OTP is required")
    .isLength({ min: 6, max: 6 })
    .withMessage("OTP must be exactly 6 digits")
    .isNumeric()
    .withMessage("OTP must contain only numbers"),
];

/**
 * Logout user
 * POST /auth/logout
 * Note: This endpoint is lenient - it will succeed even if token is invalid/expired
 * This allows logout to work even when the session has already expired
 */
export const logout = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const authHeader = req.headers.authorization;

  // Try to invalidate session if token is provided
  // But don't fail if token is missing or invalid - just clear local storage on frontend
  if (authHeader) {
    try {
      const token = authHeader.split(" ")[1];
      if (token) {
        // Try to invalidate the session, but don't throw if it fails
        await authService.logout(token).catch((error) => {
          // Log but don't throw - allow logout to succeed even if session doesn't exist
          console.log("Session invalidation failed (may already be invalid):", error?.message);
        });
      }
    } catch (error) {
      // Ignore errors - allow logout to proceed
      console.log("Logout token processing error (ignored):", error);
    }
  }

  // Always return success - frontend will clear local storage regardless
  sendSuccessResponse({
    res,
    data: {
      message: "Logged out successfully",
    },
    statusCode: HttpSuccessStatus.OK,
    message: "Logged out successfully",
  });
};

/**
 * Logout from all devices
 * POST /auth/logout-all
 */
export const logoutAll = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  if (!req.user || !req.user.id) {
    throw new UnauthorizedError("User not authenticated");
  }

  await authService.logoutAll(req.user.id);

  sendSuccessResponse({
    res,
    data: {
      message: "Logged out from all devices successfully",
    },
    statusCode: HttpSuccessStatus.OK,
    message: "Logged out from all devices successfully",
  });
};

/**
 * Get current user
 * GET /auth/me
 */
export const getMe = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  if (!req.user || !req.user.id) {
    throw new UnauthorizedError("User not authenticated");
  }

  const user = await authService.getUserById(req.user.id);

  if (!user) {
    throw new BadRequestError("User not found");
  }

  sendSuccessResponse({
    res,
    data: {
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        role: user.role,
        isActive: user.isActive,
      },
    },
    statusCode: HttpSuccessStatus.OK,
  });
};

