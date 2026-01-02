import bcrypt from "bcrypt";
import { randomInt } from "crypto";
import config from "../config";
import { BadRequestError } from "../errors/bad-request.error";
import { UnauthorizedError } from "../errors/unauthorized.error";
import logger from "../utils/logger";
import { toDate } from "../utils/date";
import otpRepository from "../repositories/otp.repository";
import userRepository from "../repositories/user.repository";

export class OtpService {
  /**
   * Generate a 6-digit OTP
   */
  private generateOtp(): string {
    // Generate random 6-digit number (100000 to 999999)
    return randomInt(100000, 999999).toString().padStart(6, "0");
  }

  /**
   * Hash OTP using bcrypt
   */
  private async hashOtp(otp: string): Promise<string> {
    const saltRounds = 10;
    return bcrypt.hash(otp, saltRounds);
  }

  /**
   * Verify OTP by comparing with hashed value
   */
  private async compareOtp(otp: string, hashedOtp: string): Promise<boolean> {
    return bcrypt.compare(otp, hashedOtp);
  }

  /**
   * Check if identifier is email or phone
   */
  private isEmail(identifier: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(identifier);
  }

  /**
   * Send OTP to identifier (email or phone)
   */
  async sendOtp(identifier: string): Promise<void> {
    // Validate identifier format
    if (!identifier || identifier.trim().length === 0) {
      throw new BadRequestError("Identifier (email or phone) is required");
    }

    // Check if user exists and is not soft-deleted
    const existingUser = await userRepository.findByIdentifier(identifier);
    if (existingUser && existingUser.deletedAt) {
      throw new BadRequestError("User account has been deleted");
    }

    // Generate OTP
    const otp = this.generateOtp();
    const hashedOtp = await this.hashOtp(otp);

    // Calculate expiry (5 minutes from now)
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + config.OTP_EXPIRY_MINUTES);

    // Store OTP in database
    await otpRepository.create({
      identifier: identifier.trim().toLowerCase(),
      hashedOtp,
      expiresAt,
    });

    // Log OTP to console (DEV ONLY)
    if (config.OTP_DELIVERY_METHOD === "console") {
      const identifierType = this.isEmail(identifier) ? "Email" : "Phone";
      logger.info(
        `[OTP] ${identifierType}: ${identifier} | OTP: ${otp} | Expires: ${expiresAt.toISOString()}`
      );
    }

    // TODO: In production, replace console log with actual SMS/email delivery
    // if (config.OTP_DELIVERY_METHOD === "sms") {
    //   await smsService.sendOtp(identifier, otp);
    // } else if (config.OTP_DELIVERY_METHOD === "email") {
    //   await emailService.sendOtp(identifier, otp);
    // }
  }

  /**
   * Verify OTP for an identifier
   * Returns true if OTP is valid (does not handle user creation)
   */
  async verifyOtp(identifier: string, otp: string): Promise<boolean> {
    if (!identifier || identifier.trim().length === 0) {
      throw new BadRequestError("Identifier (email or phone) is required");
    }

    if (!otp || otp.trim().length !== 6) {
      throw new BadRequestError("OTP must be 6 digits");
    }

    // Find the most recent unused OTP for this identifier
    const otpRecord = await otpRepository.findLatestUnused(
      identifier.trim().toLowerCase()
    );

    if (!otpRecord) {
      throw new UnauthorizedError("Invalid or expired OTP");
    }

    // Check if OTP has expired
    const expiresAt = toDate(otpRecord.expiresAt);
    if (new Date() > expiresAt) {
      throw new UnauthorizedError("OTP has expired");
    }


    // Verify OTP
    const isValid = await this.compareOtp(otp.trim(), otpRecord.hashedOtp);

    if (!isValid) {
      throw new UnauthorizedError("Invalid OTP");
    }

    // Mark OTP as used (single-use)
    await otpRepository.markAsUsed(otpRecord.id);

    return true;
  }
}

export default new OtpService();

