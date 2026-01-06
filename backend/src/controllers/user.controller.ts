import { Request, Response, NextFunction } from "express";
import { body, validationResult } from "express-validator";
import { HttpSuccessStatus, sendSuccessResponse } from "../utils/response.util";
import { BadRequestError } from "../errors/bad-request.error";
import { NotFoundError } from "../errors/not-found.error";
import { UnauthorizedError } from "../errors/unauthorized.error";
import followRepository from "../repositories/follow.repository";
import ratingRepository from "../repositories/rating.repository";
import userRepository from "../repositories/user.repository";

/**
 * Follow a user
 * POST /users/:id/follow
 */
export const followUser = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  if (!req.user || !req.user.id) {
    throw new UnauthorizedError("User not authenticated");
  }

  const { userId: targetUserId } = req.params;

  if (req.user.id === targetUserId) {
    throw new BadRequestError("You cannot follow yourself");
  }

  const follow = await followRepository.follow(req.user.id, targetUserId);

  sendSuccessResponse({
    res,
    data: { isFollowing: true, follow },
    statusCode: HttpSuccessStatus.OK,
    message: "User followed successfully",
  });
};

/**
 * Unfollow a user
 * DELETE /users/:id/follow
 */
export const unfollowUser = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  if (!req.user || !req.user.id) {
    throw new UnauthorizedError("User not authenticated");
  }

  const { userId: targetUserId } = req.params;

  await followRepository.unfollow(req.user.id, targetUserId);

  sendSuccessResponse({
    res,
    data: { isFollowing: false },
    statusCode: HttpSuccessStatus.OK,
    message: "User unfollowed successfully",
  });
};

/**
 * Toggle follow status
 * POST /users/:id/follow/toggle
 */
export const toggleFollow = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  if (!req.user || !req.user.id) {
    throw new UnauthorizedError("User not authenticated");
  }

  const { userId: targetUserId } = req.params;

  if (req.user.id === targetUserId) {
    throw new BadRequestError("You cannot follow yourself");
  }

  const result = await followRepository.toggleFollow(req.user.id, targetUserId);

  sendSuccessResponse({
    res,
    data: result,
    statusCode: HttpSuccessStatus.OK,
    message: result.isFollowing ? "User followed successfully" : "User unfollowed successfully",
  });
};

/**
 * Check if current user is following a user
 * GET /users/:id/follow/status
 */
export const checkFollowStatus = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  if (!req.user || !req.user.id) {
    throw new UnauthorizedError("User not authenticated");
  }

  const { userId: targetUserId } = req.params;

  const isFollowing = await followRepository.isFollowing(req.user.id, targetUserId);

  sendSuccessResponse({
    res,
    data: { isFollowing },
    statusCode: HttpSuccessStatus.OK,
    message: "Follow status retrieved",
  });
};

/**
 * Get follow stats for a user
 * GET /users/:id/follow/stats
 */
export const getFollowStats = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const { userId } = req.params;

  const stats = await followRepository.getFollowStats(userId);

  sendSuccessResponse({
    res,
    data: stats,
    statusCode: HttpSuccessStatus.OK,
    message: "Follow stats retrieved",
  });
};

/**
 * Get followers of a user
 * GET /users/:id/followers
 */
export const getFollowers = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const { userId } = req.params;
  const { cursor, limit = "20" } = req.query;

  const result = await followRepository.getFollowers(userId, {
    cursor: cursor as string,
    limit: parseInt(limit as string, 10),
  });

  sendSuccessResponse({
    res,
    data: result,
    statusCode: HttpSuccessStatus.OK,
    message: "Followers retrieved successfully",
  });
};

/**
 * Get users that a user is following
 * GET /users/:id/following
 */
export const getFollowing = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const { userId } = req.params;
  const { cursor, limit = "20" } = req.query;

  const result = await followRepository.getFollowing(userId, {
    cursor: cursor as string,
    limit: parseInt(limit as string, 10),
  });

  sendSuccessResponse({
    res,
    data: result,
    statusCode: HttpSuccessStatus.OK,
    message: "Following list retrieved successfully",
  });
};

/**
 * Get user's badge based on ratings
 * GET /users/:id/badge
 */
export const getUserBadge = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const { userId } = req.params;

  const badge = await ratingRepository.getUserBadge(userId);
  const stats = await ratingRepository.getUserRatingStats(userId);

  sendSuccessResponse({
    res,
    data: {
      badge,
      ratingStats: stats,
    },
    statusCode: HttpSuccessStatus.OK,
    message: "User badge retrieved",
  });
};

/**
 * Rate a user
 * POST /users/:id/rate
 */
export const rateUser = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new BadRequestError(errors.array()[0].msg);
  }

  if (!req.user || !req.user.id) {
    throw new UnauthorizedError("User not authenticated");
  }

  const { userId: targetUserId } = req.params;
  const { value, comment } = req.body;

  if (req.user.id === targetUserId) {
    throw new BadRequestError("You cannot rate yourself");
  }

  const rating = await ratingRepository.rateUser({
    raterId: req.user.id,
    ratedId: targetUserId,
    value,
    comment,
  });

  sendSuccessResponse({
    res,
    data: rating,
    statusCode: HttpSuccessStatus.CREATED,
    message: "User rated successfully",
  });
};

/**
 * Get user's ratings
 * GET /users/:id/ratings
 */
export const getUserRatings = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const { userId } = req.params;
  const { cursor, limit = "20" } = req.query;

  const result = await ratingRepository.getUserRatings(userId, {
    cursor: cursor as string,
    limit: parseInt(limit as string, 10),
  });

  sendSuccessResponse({
    res,
    data: result,
    statusCode: HttpSuccessStatus.OK,
    message: "User ratings retrieved successfully",
  });
};

/**
 * Get user's rating stats
 * GET /users/:id/ratings/stats
 */
export const getUserRatingStats = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const { userId } = req.params;

  const stats = await ratingRepository.getUserRatingStats(userId);

  sendSuccessResponse({
    res,
    data: stats,
    statusCode: HttpSuccessStatus.OK,
    message: "User rating stats retrieved",
  });
};

// Validation middleware
export const validateRateUser = [
  body("value")
    .isInt({ min: 1, max: 5 })
    .withMessage("Rating value must be between 1 and 5"),
];
