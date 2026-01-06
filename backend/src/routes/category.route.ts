import { Router } from "express";
import {
  getCategories,
  getCategoryById,
  getCategoryBySlug,
} from "../controllers/category.controller";
import { asyncHandler } from "../utils/asynchandler";

const categoryRouter: Router = Router();

/**
 * GET /categories
 * Get all talent categories
 */
categoryRouter.get("/", asyncHandler(getCategories));

/**
 * GET /categories/slug/:slug
 * Get category by slug (must be before :id to avoid conflict)
 */
categoryRouter.get("/slug/:slug", asyncHandler(getCategoryBySlug));

/**
 * GET /categories/:id
 * Get category by ID
 */
categoryRouter.get("/:id", asyncHandler(getCategoryById));

export default categoryRouter;

