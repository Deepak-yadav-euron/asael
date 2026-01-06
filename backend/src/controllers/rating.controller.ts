import { Request, Response, NextFunction } from "express";
import { body, validationResult } from "express-validator";
import { HttpSuccessStatus, sendSuccessResponse } from "../utils/response.util";
import { BadRequestError } from "../errors/bad-request.error";
import { NotFoundError } from "../errors/not-found.error";
import { UnauthorizedError } from "../errors/unauthorized.error";
import { ForbiddenError } from "../errors/forbidden.error";

// TODO: Replace with actual repository when database tables are created
// Mock data for development
const mockRatings: any[] = [];

/**
 * Update a rating
 * PUT /ratings/:ratingId
 */
export const updateRating = async (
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

  const { ratingId } = req.params;
  const { value, comment } = req.body;

  const ratingIndex = mockRatings.findIndex(r => r.id === ratingId);

  if (ratingIndex === -1) {
    throw new NotFoundError("Rating not found");
  }

  const rating = mockRatings[ratingIndex];

  if (rating.userId !== req.user.id && rating.raterId !== req.user.id) {
    throw new ForbiddenError("You can only update your own ratings");
  }

  mockRatings[ratingIndex] = {
    ...rating,
    value,
    comment: comment !== undefined ? comment : rating.comment,
    updatedAt: new Date().toISOString(),
  };

  sendSuccessResponse({
    res,
    data: mockRatings[ratingIndex],
    statusCode: HttpSuccessStatus.OK,
    message: "Rating updated successfully",
  });
};

/**
 * Delete a rating
 * DELETE /ratings/:ratingId
 */
export const deleteRating = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  if (!req.user || !req.user.id) {
    throw new UnauthorizedError("User not authenticated");
  }

  const { ratingId } = req.params;

  const ratingIndex = mockRatings.findIndex(r => r.id === ratingId);

  if (ratingIndex === -1) {
    throw new NotFoundError("Rating not found");
  }

  const rating = mockRatings[ratingIndex];

  if (rating.userId !== req.user.id && rating.raterId !== req.user.id) {
    throw new ForbiddenError("You can only delete your own ratings");
  }

  mockRatings.splice(ratingIndex, 1);

  sendSuccessResponse({
    res,
    data: { deleted: true },
    statusCode: HttpSuccessStatus.OK,
    message: "Rating deleted successfully",
  });
};

/**
 * Get a single rating by ID
 * GET /ratings/:ratingId
 */
export const getRating = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const { ratingId } = req.params;

  const rating = mockRatings.find(r => r.id === ratingId);

  if (!rating) {
    throw new NotFoundError("Rating not found");
  }

  sendSuccessResponse({
    res,
    data: rating,
    statusCode: HttpSuccessStatus.OK,
  });
};

// Validation middleware
export const validateUpdateRating = [
  body("value")
    .isInt({ min: 1, max: 5 })
    .withMessage("Rating value must be between 1 and 5"),
];

