import { randomUUID } from "crypto";
import { db } from "../db/connection";
import { Session } from "../db/types";

export class SessionRepository {
  /**
   * Create a new session
   */
  async create(data: {
    userId: string;
    token: string;
    expiresAt: Date;
    deviceId?: string;
    ipAddress?: string;
    userAgent?: string;
  }): Promise<Session> {
    const [session] = await db
      .insertInto("sessions")
      .values({
        id: randomUUID(),
        userId: data.userId,
        token: data.token,
        deviceId: data.deviceId || null,
        ipAddress: data.ipAddress || null,
        userAgent: data.userAgent || null,
        expiresAt: data.expiresAt,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returningAll()
      .execute();

    return session as unknown as Session;
  }

  /**
   * Find active session by token
   */
  async findByToken(token: string): Promise<Session | undefined> {
    const session = await db
      .selectFrom("sessions")
      .selectAll()
      .where("token", "=", token)
      .where("isActive", "=", true)
      .where("expiresAt", ">", new Date())
      .executeTakeFirst();

    return session as unknown as Session | undefined;
  }

  /**
   * Find all active sessions for a user
   */
  async findByUserId(userId: string): Promise<Session[]> {
    return db
      .selectFrom("sessions")
      .selectAll()
      .where("userId", "=", userId)
      .where("isActive", "=", true)
      .where("expiresAt", ">", new Date())
      .orderBy("createdAt", "desc")
      .execute() as unknown as Session[];
  }

  /**
   * Invalidate a session (logout)
   */
  async invalidate(token: string): Promise<void> {
    await db
      .updateTable("sessions")
      .set({
        isActive: false,
        updatedAt: new Date(),
      })
      .where("token", "=", token)
      .execute();
  }

  /**
   * Invalidate all sessions for a user (logout from all devices)
   */
  async invalidateAll(userId: string): Promise<void> {
    await db
      .updateTable("sessions")
      .set({
        isActive: false,
        updatedAt: new Date(),
      })
      .where("userId", "=", userId)
      .where("isActive", "=", true)
      .execute();
  }

  /**
   * Clean up expired sessions (maintenance task)
   */
  async cleanupExpired(): Promise<number> {
    const result = await db
      .updateTable("sessions")
      .set({
        isActive: false,
        updatedAt: new Date(),
      })
      .where("expiresAt", "<", new Date())
      .where("isActive", "=", true)
      .execute();

    return result.length;
  }
}

export default new SessionRepository();

