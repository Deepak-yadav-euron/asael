import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import config from "../config";
import { UnauthorizedError } from "../errors/unauthorized.error";
import logger from "../utils/logger";

export const authenticateUser = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    throw new UnauthorizedError("No token provided");
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, config.JWT_SECRET) as { id: string };
    req.user = decoded;
    next();
  } catch (error) {
    logger.error(error);
    throw new UnauthorizedError("Invalid token");
  }
};
