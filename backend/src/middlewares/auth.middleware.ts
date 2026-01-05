import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import config from "../config";
import { UnauthorizedError } from "../errors/unauthorized.error";
import logger from "../utils/logger";
import sessionRepository from "../repositories/session.repository";

export const authenticateUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    throw new UnauthorizedError("No token provided");
  }

  const token = authHeader.split(" ")[1];

  try {
    // Verify JWT token
    const decoded = jwt.verify(token, config.JWT_SECRET) as { id: string };

    // Verify session exists in database
    const session = await sessionRepository.findByToken(token);
    if (!session) {
      throw new UnauthorizedError("Session not found or expired");
    }

    req.user = decoded;
    next();
  } catch (error) {
    logger.error(error);
    if (error instanceof UnauthorizedError) {
      throw error;
    }
    throw new UnauthorizedError("Invalid token");
  }
};
