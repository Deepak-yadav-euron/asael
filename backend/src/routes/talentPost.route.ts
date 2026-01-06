import { Router } from "express";
import {
  getPosts,
  getPost,
  createPost,
  updatePost,
  deletePost,
  getUserPosts,
  getFeed,
  ratePost,
  getPostRatings,
  validateCreatePost,
  validateRatePost,
} from "../controllers/talentPost.controller";
import { authenticateUser } from "../middlewares/auth.middleware";
import { asyncHandler } from "../utils/asynchandler";

const postRouter: Router = Router();

/**
 * GET /posts
 * Get all posts with optional filters (categoryId, userId, search)
 */
postRouter.get("/", asyncHandler(getPosts));

/**
 * GET /posts/feed
 * Get personalized feed for authenticated user
 */
postRouter.get("/feed", asyncHandler(getFeed));

/**
 * GET /posts/user/:userId
 * Get posts by a specific user
 */
postRouter.get("/user/:userId", asyncHandler(getUserPosts));

/**
 * GET /posts/:id
 * Get a single post by ID
 */
postRouter.get("/:id", asyncHandler(getPost));

/**
 * POST /posts
 * Create a new talent post (requires authentication)
 */
postRouter.post(
  "/",
  asyncHandler(authenticateUser),
  validateCreatePost,
  asyncHandler(createPost)
);

/**
 * PUT /posts/:id
 * Update a post (requires authentication, owner only)
 */
postRouter.put(
  "/:id",
  asyncHandler(authenticateUser),
  asyncHandler(updatePost)
);

/**
 * DELETE /posts/:id
 * Delete a post (requires authentication, owner only)
 */
postRouter.delete(
  "/:id",
  asyncHandler(authenticateUser),
  asyncHandler(deletePost)
);

/**
 * POST /posts/:postId/rate
 * Rate a post (requires authentication)
 */
postRouter.post(
  "/:postId/rate",
  asyncHandler(authenticateUser),
  validateRatePost,
  asyncHandler(ratePost)
);

/**
 * GET /posts/:postId/ratings
 * Get ratings for a post
 */
postRouter.get("/:postId/ratings", asyncHandler(getPostRatings));

export default postRouter;

