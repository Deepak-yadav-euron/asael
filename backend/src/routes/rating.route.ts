import { Router } from "express";
import {
  updateRating,
  deleteRating,
  getRating,
  validateUpdateRating,
} from "../controllers/rating.controller";
import { authenticateUser } from "../middlewares/auth.middleware";
import { asyncHandler } from "../utils/asynchandler";

const ratingRouter: Router = Router();

/**
 * GET /ratings/:ratingId
 * Get a rating by ID
 */
ratingRouter.get("/:ratingId", asyncHandler(getRating));

/**
 * PUT /ratings/:ratingId
 * Update a rating (requires authentication, owner only)
 */
ratingRouter.put(
  "/:ratingId",
  asyncHandler(authenticateUser),
  validateUpdateRating,
  asyncHandler(updateRating)
);

/**
 * DELETE /ratings/:ratingId
 * Delete a rating (requires authentication, owner only)
 */
ratingRouter.delete(
  "/:ratingId",
  asyncHandler(authenticateUser),
  asyncHandler(deleteRating)
);

export default ratingRouter;

