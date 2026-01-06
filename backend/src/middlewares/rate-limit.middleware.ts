import { NextFunction, Request, Response } from "express";
import { TooManyRequestsError } from "../errors/too-many-request.error";

/**
 * Simple in-memory rate limiter for OTP requests
 * In production, consider using Redis for distributed rate limiting
 */
interface RateLimitEntry {
  count: number;
  resetTime: number;
}

const rateLimitStore = new Map<string, RateLimitEntry>();

/**
 * Rate limiting middleware for OTP requests
 * @param windowMs - Time window in milliseconds
 * @param maxRequests - Maximum requests allowed in the window
 */
export const rateLimit = (windowMs: number, maxRequests: number) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    // Use identifier (email/phone) as the key, fallback to IP
    const identifier = req.body?.identifier || req.ip || "unknown";
    const key = `otp:${identifier}`;
    const now = Date.now();

    const entry = rateLimitStore.get(key);

    if (!entry || now > entry.resetTime) {
      // Create new entry or reset expired entry
      rateLimitStore.set(key, {
        count: 1,
        resetTime: now + windowMs,
      });
      return next();
    }

    if (entry.count >= maxRequests) {
      const remainingSeconds = Math.ceil((entry.resetTime - now) / 1000);
      throw new TooManyRequestsError(
        `Too many OTP requests. Please try again in ${remainingSeconds} seconds.`
      );
    }

    // Increment count
    entry.count++;
    rateLimitStore.set(key, entry);

    // Clean up expired entries periodically (every 5 minutes)
    if (Math.random() < 0.01) {
      // 1% chance to clean up on each request
      for (const [k, v] of rateLimitStore.entries()) {
        if (now > v.resetTime) {
          rateLimitStore.delete(k);
        }
      }
    }

    next();
  };
};

