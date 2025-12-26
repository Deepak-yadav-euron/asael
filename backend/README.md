# API-Server-Boilerplate

A production-ready Express.js 5 backend API boilerplate with TypeScript, featuring comprehensive error handling, input sanitization, and standardized response formatting..

## 🚀 Quick Start

### Prerequisites

- Node.js (v18 or higher)
- pnpm (v9 or higher) - [Install pnpm](https://pnpm.io/installation)
- PostgreSQL (for database)
- Redis (optional, for caching)

### Installation

```bash
# Clone the repository
git clone git@github.com:euron-sde-team/api-server-boilerplate.git
cd api-server-boilterplate

# Install dependencies
pnpm install

# Copy environment variables
cp .env.example .env

# Update .env with your configuration
# DATABASE_URL, JWT_SECRET, etc.

# Build the project
pnpm run build

# Start development server
pnpm run dev
```

The server will start on `http://localhost:4000` (or the port specified in your `.env` file).

## 📁 Project Structure

```
src/
├── @types/              # TypeScript type definitions
│   └── custom.d.ts      # Custom Express Request extensions
├── app.ts               # Express app configuration
├── index.ts             # Application entry point
├── config/              # Configuration files
│   └── index.ts         # Environment configuration
├── controllers/         # Request handlers (business logic entry points)
│   └── health.controller.ts
├── services/            # Business logic layer
│   ├── health.service.ts
│   └── user.service.ts
├── repositories/        # Data access layer
│   └── user.repository.ts
├── routes/              # Route definitions
│   ├── index.route.ts   # Root router
│   └── v1.route.ts      # API v1 routes
├── middlewares/         # Express middlewares
│   ├── auth.middleware.ts        # JWT authentication
│   ├── error-handler.middleware.ts # Global error handler
│   └── sanitize.middleware.ts    # XSS sanitization
├── errors/              # Custom error classes
│   ├── custom.error.ts
│   ├── bad-request.error.ts
│   ├── not-found.error.ts
│   └── ... (other error types)
├── db/                  # Database configuration
│   ├── connection.ts    # Database connection (Kysely)
│   ├── enums.ts         # Database enums
│   └── types.ts         # Database types
├── types/               # TypeScript interfaces
│   └── response.type.ts # Response format types
└── utils/               # Utility functions
    ├── asynchandler.ts  # Async error wrapper
    ├── response.util.ts # Response helper functions
    ├── logger/          # Winston logger configuration
    └── ... (other utilities)
```

## 🎯 Controller Response Handling

### Success Responses

Use the `sendSuccessResponse` utility function for all success responses. This ensures consistent response formatting across your API.

#### Import

```typescript
import { HttpSuccessStatus, sendSuccessResponse } from "../utils/response.util";
```

#### Basic Usage

```typescript
import { Request, Response, NextFunction } from "express";
import { HttpSuccessStatus, sendSuccessResponse } from "../utils/response.util";
import { asyncHandler } from "../utils/asynchandler";
import userService from "../services/user.service";

export const getUsers = async (
  _req: Request,
  res: Response,
  _next: NextFunction
): Promise<void> => {
  const users = await userService.getAllUsers();
  sendSuccessResponse({ 
    res, 
    data: users, 
    statusCode: HttpSuccessStatus.OK 
  });
};
```

#### Available Status Codes

```typescript
enum HttpSuccessStatus {
  OK = 200,           // Standard success
  CREATED = 201,      // Resource created
  ACCEPTED = 202,     // Request accepted (async processing)
  NO_CONTENT = 204,   // Success with no response body
}
```

#### Examples

**1. Standard GET request (200 OK)**
```typescript
export const getUser = async (req: Request, res: Response): Promise<void> => {
  const user = await userService.getUserById(req.params.id);
  sendSuccessResponse({ 
    res, 
    data: user, 
    statusCode: HttpSuccessStatus.OK 
  });
};
```

**2. Create resource (201 CREATED)**
```typescript
export const createUser = async (req: Request, res: Response): Promise<void> => {
  const user = await userService.createUser(req.body);
  sendSuccessResponse({ 
    res, 
    data: user, 
    statusCode: HttpSuccessStatus.CREATED,
    message: "User created successfully" 
  });
};
```

**3. Async processing (202 ACCEPTED)**
```typescript
export const processTask = async (req: Request, res: Response): Promise<void> => {
  await taskService.queueTask(req.body);
  sendSuccessResponse({ 
    res, 
    data: { taskId: task.id }, 
    statusCode: HttpSuccessStatus.ACCEPTED,
    message: "Task queued for processing" 
  });
};
```

**4. No content response (204 NO_CONTENT)**
```typescript
export const deleteUser = async (req: Request, res: Response): Promise<void> => {
  await userService.deleteUser(req.params.id);
  sendSuccessResponse({ 
    res, 
    data: null, 
    statusCode: HttpSuccessStatus.NO_CONTENT 
  });
};
```

#### Response Format

All success responses follow this structure:

```json
{
  "data": { /* your data */ },
  "statusCode": 200,
  "message": "Request successful",
  "success": true
}
```

### Error Responses

Errors are handled automatically through the global error handler. Simply throw custom error classes in your controllers.

#### Available Error Classes

```typescript
// 400 Bad Request
throw new BadRequestError("Invalid input");

// 401 Unauthorized
throw new UnauthorizedError("Authentication required");

// 403 Forbidden
throw new ForbiddenError("Insufficient permissions");

// 404 Not Found
throw new NotFoundError("Resource not found");

// 409 Conflict
throw new ConflictErrorJSON();

// 422 Unprocessable Entity
throw new UnprocessableError("Validation failed");

// 429 Too Many Requests
throw new TooManyRequestsError("Rate limit exceeded");

// 500 Internal Server Error
throw new InternalServerError("Something went wrong");
```

#### Example

```typescript
import { NotFoundError, BadRequestError } from "../errors";
import { asyncHandler } from "../utils/asynchandler";

export const getUser = asyncHandler(async (req: Request, res: Response) => {
  if (!req.params.id) {
    throw new BadRequestError("User ID is required");
  }

  const user = await userService.getUserById(req.params.id);
  
  if (!user) {
    throw new NotFoundError("User not found");
  }

  sendSuccessResponse({ res, data: user, statusCode: HttpSuccessStatus.OK });
});
```

#### Error Response Format

```json
{
  "error": {
    "message": "User not found"
  },
  "statusCode": 404,
  "message": "route: /api/v1/users/123, errorMsg: User not found, rayId: ABC123...",
  "success": false
}
```

**Note:** Each error includes a unique `rayId` for tracking and debugging.

## 🔒 Security Features

### 1. XSS Protection
- **express-xss-sanitizer**: Automatically sanitizes all user inputs (body, query, params, headers)
- Express 5 compatible
- Based on DOMPurify (industry-standard)

### 2. Security Headers
- **Helmet**: Configures security headers including:
  - Content Security Policy (CSP)
  - XSS Filter
  - Frame Guard
  - And more...

### 3. Input Validation
- **express-validator**: Use in route handlers for detailed validation
- Example:
```typescript
import { body, validationResult } from "express-validator";

app.post("/users", [
  body("email").isEmail(),
  body("password").isLength({ min: 8 }),
], asyncHandler(createUser));
```

### 4. SQL Injection Protection
- **Kysely/Prisma**: Use parameterized queries (built-in protection)
- Never use string concatenation for SQL queries

## 🛠️ Development Workflow

### Available Scripts

```bash
# Development
pnpm run dev              # Start development server with hot reload

# Building
pnpm run build            # Build for production
pnpm run build:prod       # Production build

# Code Quality
pnpm run lint             # Run ESLint
pnpm run lint:fix         # Fix linting issues
pnpm run type-check       # TypeScript type checking

# Cleanup
pnpm run clean            # Remove dist folder
```

### Creating a New Controller

1. **Create the service** (`src/services/example.service.ts`):
```typescript
class ExampleService {
  async getData() {
    // Business logic
    return data;
  }
}

export default new ExampleService();
```

2. **Create the controller** (`src/controllers/example.controller.ts`):
```typescript
import { Request, Response } from "express";
import { HttpSuccessStatus, sendSuccessResponse } from "../utils/response.util";
import { asyncHandler } from "../utils/asynchandler";
import exampleService from "../services/example.service";

export const getData = asyncHandler(async (
  _req: Request,
  res: Response
): Promise<void> => {
  const data = await exampleService.getData();
  sendSuccessResponse({ res, data, statusCode: HttpSuccessStatus.OK });
});
```

3. **Create the route** (`src/routes/v1.route.ts`):
```typescript
import { Router } from "express";
import { getData } from "../controllers/example.controller";
import { asyncHandler } from "../utils/asynchandler";

const v1Router = Router();
v1Router.get("/example", asyncHandler(getData));

export default v1Router;
```

### Best Practices

1. **Always use `asyncHandler`** to wrap async controllers
2. **Use `sendSuccessResponse`** for all success responses
3. **Throw custom errors** instead of returning error responses manually
4. **Keep controllers thin** - move business logic to services
5. **Use repositories** for database operations
6. **Validate input** using express-validator in routes

## 📝 Environment Variables

Create a `.env` file with the following variables:

```env
# Server
PORT=4000
NODE_ENV=development

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/dbname

# JWT
JWT_SECRET=your-secret-key

# Redis (optional)
REDIS_URL=redis://localhost:6379

# AWS (for CloudWatch logging, optional)
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your-key
AWS_SECRET_ACCESS_KEY=your-secret
```

## 🧪 Testing

```bash
# Run tests (when implemented)
pnpm test
```

## 📚 Additional Resources

- [Express.js Documentation](https://expressjs.com/)
- [Express Validator](https://express-validator.github.io/docs/)
- [Kysely Documentation](https://kysely.dev/)
- [TypeScript Documentation](https://www.typescriptlang.org/docs/)

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Run linting and type checking
4. Submit a pull request

## 👤 Key Contributor

**Raushan Kumar**
- GitHub: [@raushansde](https://github.com/raushansde)
- GitHub: [@code-raushan](https://github.com/code-raushan)

