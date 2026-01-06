import { Request, Response, NextFunction } from "express";
import { body, validationResult } from "express-validator";
import { HttpSuccessStatus, sendSuccessResponse } from "../utils/response.util";
import { BadRequestError } from "../errors/bad-request.error";
import { NotFoundError } from "../errors/not-found.error";
import { UnauthorizedError } from "../errors/unauthorized.error";
import { ForbiddenError } from "../errors/forbidden.error";
import talentPostRepository from "../repositories/talentPost.repository";
import ratingRepository from "../repositories/rating.repository";

/**
 * Get all posts with filtering and pagination
 * GET /posts
 */
export const getPosts = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const { categoryId, userId, search, cursor, limit = "10" } = req.query;

  const result = await talentPostRepository.findAll({
    categoryId: categoryId as string,
    userId: userId as string,
    search: search as string,
    cursor: cursor as string,
    limit: parseInt(limit as string, 10),
  });

  sendSuccessResponse({
    res,
    data: {
      posts: result.posts,
      nextCursor: result.nextCursor,
      hasMore: result.hasMore,
    },
    statusCode: HttpSuccessStatus.OK,
    message: "Posts retrieved successfully",
  });
};

/**
 * Get post by ID
 * GET /posts/:id
 */
export const getPost = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const { id } = req.params;

  const post = await talentPostRepository.findById(id);

  if (!post) {
    throw new NotFoundError("Post not found");
  }

  // Increment view count
  await talentPostRepository.incrementViews(id);

  sendSuccessResponse({
    res,
    data: post,
    statusCode: HttpSuccessStatus.OK,
    message: "Post retrieved successfully",
  });
};

/**
 * Create a new talent post
 * POST /posts
 */
export const createPost = async (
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

  const { title, description, categoryId, price, location, media } = req.body;

  const post = await talentPostRepository.create({
    userId: req.user.id,
    title,
    description,
    categoryId,
    price,
    location,
    media,
  });

  // Fetch the full post with relations
  const fullPost = await talentPostRepository.findById(post.id);

  sendSuccessResponse({
    res,
    data: fullPost,
    statusCode: HttpSuccessStatus.CREATED,
    message: "Post created successfully",
  });
};

/**
 * Update a post
 * PUT /posts/:id
 */
export const updatePost = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const { id } = req.params;

  if (!req.user || !req.user.id) {
    throw new UnauthorizedError("User not authenticated");
  }

  const existingPost = await talentPostRepository.findById(id);

  if (!existingPost) {
    throw new NotFoundError("Post not found");
  }

  if (existingPost.userId !== req.user.id) {
    throw new ForbiddenError("You can only update your own posts");
  }

  const { title, description, categoryId, price } = req.body;

  await talentPostRepository.update(id, {
    title,
    description,
    categoryId,
    price,
  });

  const updatedPost = await talentPostRepository.findById(id);

  sendSuccessResponse({
    res,
    data: updatedPost,
    statusCode: HttpSuccessStatus.OK,
    message: "Post updated successfully",
  });
};

/**
 * Delete a post
 * DELETE /posts/:id
 */
export const deletePost = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const { id } = req.params;

  if (!req.user || !req.user.id) {
    throw new UnauthorizedError("User not authenticated");
  }

  const existingPost = await talentPostRepository.findById(id);

  if (!existingPost) {
    throw new NotFoundError("Post not found");
  }

  if (existingPost.userId !== req.user.id) {
    throw new ForbiddenError("You can only delete your own posts");
  }

  await talentPostRepository.delete(id);

  sendSuccessResponse({
    res,
    data: { deleted: true },
    statusCode: HttpSuccessStatus.OK,
    message: "Post deleted successfully",
  });
};

/**
 * Get posts by user
 * GET /posts/user/:userId
 */
export const getUserPosts = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const { userId } = req.params;
  const { cursor, limit = "10" } = req.query;

  const result = await talentPostRepository.findAll({
    userId,
    cursor: cursor as string,
    limit: parseInt(limit as string, 10),
  });

  sendSuccessResponse({
    res,
    data: {
      posts: result.posts,
      nextCursor: result.nextCursor,
      hasMore: result.hasMore,
    },
    statusCode: HttpSuccessStatus.OK,
    message: "User posts retrieved successfully",
  });
};

/**
 * Get feed posts (posts from followed users or trending)
 * GET /posts/feed
 */
export const getFeed = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const { cursor, limit = "10" } = req.query;

  // For now, return all posts sorted by date (newest first)
  // TODO: Implement actual feed algorithm based on followed users
  const result = await talentPostRepository.findAll({
    cursor: cursor as string,
    limit: parseInt(limit as string, 10),
  });

  sendSuccessResponse({
    res,
    data: {
      posts: result.posts,
      nextCursor: result.nextCursor,
      hasMore: result.hasMore,
    },
    statusCode: HttpSuccessStatus.OK,
    message: "Feed retrieved successfully",
  });
};

/**
 * Rate a post
 * POST /posts/:postId/rate
 */
export const ratePost = async (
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

  const { postId } = req.params;
  const { value, comment } = req.body;

  const post = await talentPostRepository.findById(postId);

  if (!post) {
    throw new NotFoundError("Post not found");
  }

  const rating = await ratingRepository.ratePost({
    raterId: req.user.id,
    talentPostId: postId,
    value,
    comment,
  });

  sendSuccessResponse({
    res,
    data: rating,
    statusCode: HttpSuccessStatus.CREATED,
    message: "Post rated successfully",
  });
};

/**
 * Get post ratings
 * GET /posts/:postId/ratings
 */
export const getPostRatings = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const { postId } = req.params;
  const { cursor, limit = "10" } = req.query;

  const post = await talentPostRepository.findById(postId);

  if (!post) {
    throw new NotFoundError("Post not found");
  }

  const result = await ratingRepository.getPostRatings(postId, {
    cursor: cursor as string,
    limit: parseInt(limit as string, 10),
  });

  sendSuccessResponse({
    res,
    data: {
      ratings: result.ratings,
      nextCursor: result.nextCursor,
      hasMore: result.hasMore,
    },
    statusCode: HttpSuccessStatus.OK,
    message: "Post ratings retrieved successfully",
  });
};

// Validation middleware
export const validateCreatePost = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Title is required")
    .isLength({ min: 3, max: 255 })
    .withMessage("Title must be between 3 and 255 characters"),
  body("description")
    .trim()
    .notEmpty()
    .withMessage("Description is required")
    .isLength({ min: 10, max: 5000 })
    .withMessage("Description must be between 10 and 5000 characters"),
  body("categoryId").trim().notEmpty().withMessage("Category is required"),
];

export const validateRatePost = [
  body("value")
    .isInt({ min: 1, max: 5 })
    .withMessage("Rating value must be between 1 and 5"),
];
