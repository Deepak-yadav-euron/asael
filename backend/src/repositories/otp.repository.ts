import { randomUUID } from "crypto";
import { db } from "../db/connection";
import { Otp } from "../db/types";

export class OtpRepository {
  /**
   * Create a new OTP record
   */
  async create(data: {
    identifier: string;
    hashedOtp: string;
    expiresAt: Date;
  }): Promise<Otp> {
    const [otp] = await db
      .insertInto("otps")
      .values({
        id: randomUUID(),
        identifier: data.identifier,
        hashedOtp: data.hashedOtp,
        expiresAt: data.expiresAt,
        used: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returningAll()
      .execute();

    return otp as unknown as Otp;
  }

  /**
   * Find the most recent unused OTP for an identifier
   */
  async findLatestUnused(identifier: string): Promise<Otp | undefined> {
    const otp = await db
      .selectFrom("otps")
      .selectAll()
      .where("identifier", "=", identifier)
      .where("used", "=", false)
      .where("expiresAt", ">", new Date())
      .orderBy("createdAt", "desc")
      .limit(1)
      .executeTakeFirst();

    return otp as unknown as Otp | undefined;
  }

  /**
   * Mark an OTP as used
   */
  async markAsUsed(id: string): Promise<void> {
    await db
      .updateTable("otps")
      .set({
        used: true,
        updatedAt: new Date(),
      })
      .where("id", "=", id)
      .execute();
  }

  /**
   * Count recent OTP requests for an identifier (for rate limiting)
   */
  async countRecentRequests(
    identifier: string,
    since: Date
  ): Promise<number> {
    const result = await db
      .selectFrom("otps")
      .select(({ fn }) => [fn.count<number>("id").as("count")])
      .where("identifier", "=", identifier)
      .where("createdAt", ">=", since)
      .executeTakeFirst();

    return Number(result?.count || 0);
  }

  /**
   * Clean up expired OTPs (optional maintenance task)
   */
  async cleanupExpired(): Promise<number> {
    const result = await db
      .deleteFrom("otps")
      .where("expiresAt", "<", new Date())
      .execute();

    return result.length;
  }
}

export default new OtpRepository();

