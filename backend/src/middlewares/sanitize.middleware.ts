/**
 * XSS Sanitization Middleware
 *
 * Uses express-xss-sanitizer - a production-grade, battle-tested package
 * that sanitizes user inputs to prevent XSS attacks.
 *
 * Features:
 * - Express 5 compatible
 * - Actively maintained
 * - Sanitizes req.body, req.query, req.headers, and req.params
 * - Based on DOMPurify (industry-standard XSS sanitizer)
 *
 * Note: For additional input validation, use express-validator in your route handlers.
 * SQL injection protection is handled at the database layer via parameterized queries
 * (Kysely/Prisma provide this by default).
 */

import { xss } from "express-xss-sanitizer";

/**
 * XSS sanitization middleware
 * Sanitizes all user inputs (body, query, params, headers) to prevent XSS attacks
 *
 * Configuration options:
 * - allowedKeys: Array of keys to skip sanitization (optional)
 * - allowedAttributes: Object mapping tags to allowed attributes (optional)
 *
 * @example
 * ```typescript
 * // Basic usage
 * app.use(xss());
 *
 * // With options
 * app.use(xss({
 *   allowedKeys: ['description'], // Allow HTML in description field
 *   allowedAttributes: {
 *     input: ['value']
 *   }
 * }));
 * ```
 */
export const sanitizeInput = xss();

