import { Router } from "express";
import { health, helloWorld } from "../controllers/health.controller";
import { asyncHandler } from "../utils/asynchandler";
import authRouter from "./auth.route";
// Talent post, badge, follow, rating feature routes
import categoryRouter from "./category.route";
import postRouter from "./talentPost.route";
import userRouter from "./user.route";
import ratingRouter from "./rating.route";

const v1Router: Router = Router();

// Health check routes
v1Router.get("/", asyncHandler(helloWorld));
v1Router.get("/health", asyncHandler(health));

// Auth routes (upstream)
v1Router.use("/auth", authRouter);

// Category routes
v1Router.use("/categories", categoryRouter);

// TalentPost routes
v1Router.use("/posts", postRouter);

// User routes (follow, ratings, badges)
v1Router.use("/users", userRouter);

// Rating management routes
v1Router.use("/ratings", ratingRouter);

export default v1Router;
