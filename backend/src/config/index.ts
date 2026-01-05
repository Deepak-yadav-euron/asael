import dotenv from "dotenv";
dotenv.config();

const config = {
  NODE_ENV: process.env.NODE_ENV ?? "development",
  PORT: process.env.PORT ?? "4000",

  JWT_SECRET: process.env.JWT_SECRET ?? "your-default-jwt-secret",
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN ?? "7d",

  SERVER_NAME: `${process.env.SERVER_NAME ?? "api-server-boilerplate"}-${process.env.NODE_ENV ?? "development"}`,

  PG_DATABASE_HOST: process.env.PG_DATABASE_HOST ?? "localhost",
  PG_DATABASE_USER: process.env.PG_DATABASE_USER ?? "postgres",
  PG_DATABASE_PASSWORD: process.env.PG_DATABASE_PASSWORD ?? "postgres",
  PG_DATABASE_PORT: process.env.PG_DATABASE_PORT ?? "5432",
  PG_DATABASE: process.env.PG_DATABASE ?? "api-server-boilerplate",

  // Connection pool configuration (per worker)
  // Recommended: Set PG_POOL_MAX based on: (DB_MAX_CONNECTIONS / NUM_WORKERS) - 2
  // Example: 100 max DB connections, 8 workers = (100/8) - 2 = 10.5, so use 10
  PG_POOL_MAX: process.env.PG_POOL_MAX, // Max connections per worker pool (default: 10)
  PG_POOL_MIN: process.env.PG_POOL_MIN, // Min connections per worker pool (default: 0)
  PG_CONNECTION_TIMEOUT: process.env.PG_CONNECTION_TIMEOUT, // Connection timeout in ms (default: 10000)
  PG_IDLE_TIMEOUT: process.env.PG_IDLE_TIMEOUT, // Idle connection timeout in ms (default: 30000)

  CLOUDWATCH_LOG_GROUP_NAME: process.env.CLOUDWATCH_LOG_GROUP_NAME ?? "api-server-boilerplate",
  CLOUDWATCH_LOGS_ID: process.env.CLOUDWATCH_LOGS_ID ?? "your-aws-access-key-id",
  CLOUDWATCH_LOGS_SECRET: process.env.CLOUDWATCH_LOGS_SECRET ?? "your-aws-secret-access-key",
  CLOUDWATCH_LOGS_REGION: process.env.CLOUDWATCH_LOGS_REGION ?? "your-aws-region",

  // OTP Configuration
  OTP_DELIVERY_METHOD: process.env.OTP_DELIVERY_METHOD ?? "console", // console, sms, email
  OTP_EXPIRY_MINUTES: Number(process.env.OTP_EXPIRY_MINUTES) || 5,
  OTP_RATE_LIMIT_WINDOW_MS: Number(process.env.OTP_RATE_LIMIT_WINDOW_MS) || 60000, // 1 minute
  OTP_RATE_LIMIT_MAX_REQUESTS: Number(process.env.OTP_RATE_LIMIT_MAX_REQUESTS) || 3,

};

export default config;
