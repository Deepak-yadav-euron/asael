import { Request, Response, NextFunction } from "express";
import { HttpSuccessStatus, sendSuccessResponse } from "../utils/response.util";
import { NotFoundError } from "../errors/not-found.error";
import categoryRepository from "../repositories/category.repository";

/**
 * Get all categories
 * GET /categories
 */
export const getCategories = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const { level, parentId } = req.query;

  let categories;

  if (parentId) {
    categories = await categoryRepository.findByParentId(parentId as string);
  } else if (level === "0" || level === "main") {
    categories = await categoryRepository.findMainCategories();
  } else {
    categories = await categoryRepository.findAll();
  }

  sendSuccessResponse({
    res,
    data: categories,
    statusCode: HttpSuccessStatus.OK,
    message: "Categories retrieved successfully",
  });
};

/**
 * Get category by ID
 * GET /categories/:id
 */
export const getCategoryById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const { id } = req.params;

  const category = await categoryRepository.findById(id);

  if (!category) {
    throw new NotFoundError("Category not found");
  }

  sendSuccessResponse({
    res,
    data: category,
    statusCode: HttpSuccessStatus.OK,
    message: "Category retrieved successfully",
  });
};

/**
 * Get category by slug
 * GET /categories/slug/:slug
 */
export const getCategoryBySlug = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const { slug } = req.params;

  const category = await categoryRepository.findBySlug(slug);

  if (!category) {
    throw new NotFoundError("Category not found");
  }

  sendSuccessResponse({
    res,
    data: category,
    statusCode: HttpSuccessStatus.OK,
    message: "Category retrieved successfully",
  });
};
