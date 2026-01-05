import bcrypt from "bcrypt";
import jwt, { SignOptions } from "jsonwebtoken";
import { randomInt } from "crypto";
import config from "../config";
import { ConflictErrorJSON } from "../errors/conflict-custom.error";
import { BadRequestError } from "../errors/bad-request.error";
import logger from "../utils/logger";
import userRepository from "../repositories/user.repository";
import profileRepository from "../repositories/profile.repository";
import sessionRepository from "../repositories/session.repository";
import { db } from "../db/connection";
import { User } from "../db/types";

export interface AuthResult {
  user: User;
  token: string;
  isNewUser: boolean;
}

export class AuthService {
  /**
   * Generate a unique username from email or phone
   */
  private generateUsername(identifier: string, isEmail: boolean): string {
    let baseUsername: string;

    if (isEmail) {
      // Extract username from email (before @)
      baseUsername = identifier.split("@")[0].toLowerCase();
      // Remove special characters, keep only alphanumeric
      baseUsername = baseUsername.replace(/[^a-z0-9]/g, "");
    } else {
      // For phone, use last 8 digits
      const digits = identifier.replace(/\D/g, "");
      baseUsername = `user${digits.slice(-8)}`;
    }

    // Ensure minimum length
    if (baseUsername.length < 3) {
      baseUsername = `user${baseUsername}`;
    }

    // Ensure max length (database constraint)
    if (baseUsername.length > 50) {
      baseUsername = baseUsername.substring(0, 50);
    }

    return baseUsername;
  }

  /**
   * Generate a unique username with suffix if needed
   */
  private async generateUniqueUsername(baseUsername: string): Promise<string> {
    let username = baseUsername;
    let attempts = 0;
    const maxAttempts = 100;

    while (await userRepository.usernameExists(username)) {
      attempts++;
      if (attempts > maxAttempts) {
        // Fallback to random suffix
        const randomSuffix = randomInt(100000, 999999);
        username = `${baseUsername}${randomSuffix}`;
        break;
      }
      // Add numeric suffix
      username = `${baseUsername}${attempts}`;
    }

    return username;
  }

  /**
   * Check if identifier is email
   */
  private isEmail(identifier: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(identifier);
  }

  /**
   * Generate a random password (for OTP-based auth, password is not used but required by schema)
   */
  private async generateRandomPassword(): Promise<string> {
    // Generate a secure random password that will never be used
    // Since we're using OTP auth, this is just to satisfy the schema requirement
    const randomBytes = randomInt(1000000000000, 9999999999999);
    return bcrypt.hash(randomBytes.toString(), 10);
  }

  /**
   * Authenticate or register user after OTP verification
   */
  async authenticateAfterOtp(identifier: string): Promise<AuthResult> {
    const normalizedIdentifier = identifier.trim().toLowerCase();
    const isEmail = this.isEmail(normalizedIdentifier);

    // Find existing user
    let user = await userRepository.findByIdentifier(normalizedIdentifier);

    if (user) {
      // Existing user - login
      logger.info(`User login: ${user.email} (${user.id})`);
      const token = this.generateToken(user.id);

      // Store session in database
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 7); // 7 days from now

      await sessionRepository.create({
        userId: user.id,
        token,
        expiresAt,
      });

      return {
        user,
        token,
        isNewUser: false,
      };
    }

    // New user - register
    // Generate username
    const baseUsername = this.generateUsername(normalizedIdentifier, isEmail);
    const username = await this.generateUniqueUsername(baseUsername);

    // Generate random password (not used in OTP auth, but required by schema)
    const password = await this.generateRandomPassword();

    // Create user
    try {
      // For phone-based auth, generate unique email
      let email: string;
      if (isEmail) {
        email = normalizedIdentifier;
      } else {
        // Generate unique email for phone users
        const phoneDigits = normalizedIdentifier.replace(/\D/g, "");
        let uniqueEmail = `phone_${phoneDigits}@otp.local`;
        let emailAttempts = 0;
        
        // Ensure email is unique
        while (await userRepository.emailExists(uniqueEmail)) {
          emailAttempts++;
          uniqueEmail = `phone_${phoneDigits}_${emailAttempts}@otp.local`;
          if (emailAttempts > 100) {
            // Fallback with timestamp
            uniqueEmail = `phone_${phoneDigits}_${Date.now()}@otp.local`;
            break;
          }
        }
        email = uniqueEmail;
      }

      user = await userRepository.create({
        email,
        username,
        password,
      });

      logger.info(`New user registered: ${user.email} (${user.id})`);

      // Create profile
      await profileRepository.create({
        userId: user.id,
        phoneNumber: !isEmail ? normalizedIdentifier : undefined,
      });

      // Generate token
      const token = this.generateToken(user.id);

      // Store session in database
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 7); // 7 days from now (matching JWT_EXPIRES_IN)

      await sessionRepository.create({
        userId: user.id,
        token,
        expiresAt,
      });

      return {
        user,
        token,
        isNewUser: true,
      };
    } catch (error: any) {
      // Handle unique constraint violations
      if (error.code === "23505" || error.message?.includes("unique")) {
        // User was created between check and insert, try to find them
        user = await userRepository.findByIdentifier(normalizedIdentifier);
        if (user) {
          const token = this.generateToken(user.id);

          // Store session in database
          const expiresAt = new Date();
          expiresAt.setDate(expiresAt.getDate() + 7);

          await sessionRepository.create({
            userId: user.id,
            token,
            expiresAt,
          });

          return {
            user,
            token,
            isNewUser: false,
          };
        }
        throw new ConflictErrorJSON();
      }
      logger.error("Error creating user:", error);
      throw new BadRequestError("Failed to create user account");
    }
  }

  /**
   * Generate JWT token
   */
  private generateToken(userId: string): string {
    return jwt.sign(
      { id: userId },
      config.JWT_SECRET as string,
      { expiresIn: config.JWT_EXPIRES_IN } as SignOptions
    );
  }

  /**
   * Get user by ID (for authenticated requests)
   */
  async getUserById(userId: string): Promise<User | undefined> {
    return db
      .selectFrom("users")
      .selectAll()
      .where("id", "=", userId)
      .where("deletedAt", "is", null)
      .executeTakeFirst() as unknown as User | undefined;
  }

  /**
   * Logout user (invalidate session)
   */
  async logout(token: string): Promise<void> {
    await sessionRepository.invalidate(token);
  }

  /**
   * Logout from all devices
   */
  async logoutAll(userId: string): Promise<void> {
    await sessionRepository.invalidateAll(userId);
  }

  /**
   * Verify session exists and is valid
   */
  async verifySession(token: string): Promise<boolean> {
    const session = await sessionRepository.findByToken(token);
    return !!session;
  }
}

export default new AuthService();

