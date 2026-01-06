import { Router } from "express";
import {
  followUser,
  unfollowUser,
  toggleFollow,
  checkFollowStatus,
  getFollowStats,
  getFollowers,
  getFollowing,
  getUserBadge,
  rateUser,
  getUserRatings,
  getUserRatingStats,
  validateRateUser,
} from "../controllers/user.controller";
import { authenticateUser } from "../middlewares/auth.middleware";
import { asyncHandler } from "../utils/asynchandler";

const userRouter: Router = Router();

// ==================== FOLLOW ROUTES ====================

/**
 * POST /users/:userId/follow
 * Follow a user (requires authentication)
 */
userRouter.post(
  "/:userId/follow",
  asyncHandler(authenticateUser),
  asyncHandler(followUser)
);

/**
 * DELETE /users/:userId/follow
 * Unfollow a user (requires authentication)
 */
userRouter.delete(
  "/:userId/follow",
  asyncHandler(authenticateUser),
  asyncHandler(unfollowUser)
);

/**
 * POST /users/:userId/follow/toggle
 * Toggle follow status (requires authentication)
 */
userRouter.post(
  "/:userId/follow/toggle",
  asyncHandler(authenticateUser),
  asyncHandler(toggleFollow)
);

/**
 * GET /users/:userId/follow/status
 * Check if current user follows the target user (requires authentication)
 */
userRouter.get(
  "/:userId/follow/status",
  asyncHandler(authenticateUser),
  asyncHandler(checkFollowStatus)
);

/**
 * GET /users/:userId/follow/stats
 * Get followers and following count for a user
 */
userRouter.get("/:userId/follow/stats", asyncHandler(getFollowStats));

/**
 * GET /users/:userId/followers
 * Get list of followers
 */
userRouter.get("/:userId/followers", asyncHandler(getFollowers));

/**
 * GET /users/:userId/following
 * Get list of users being followed
 */
userRouter.get("/:userId/following", asyncHandler(getFollowing));

// ==================== BADGE ROUTES ====================

/**
 * GET /users/:userId/badge
 * Get user's badge (Diamond, Gold, Silver, Bronze)
 */
userRouter.get("/:userId/badge", asyncHandler(getUserBadge));

// ==================== RATING ROUTES ====================

/**
 * POST /users/:userId/rate
 * Rate a user (requires authentication)
 */
userRouter.post(
  "/:userId/rate",
  asyncHandler(authenticateUser),
  validateRateUser,
  asyncHandler(rateUser)
);

/**
 * GET /users/:userId/ratings
 * Get ratings for a user
 */
userRouter.get("/:userId/ratings", asyncHandler(getUserRatings));

/**
 * GET /users/:userId/ratings/stats
 * Get rating statistics for a user
 */
userRouter.get("/:userId/ratings/stats", asyncHandler(getUserRatingStats));

export default userRouter;

