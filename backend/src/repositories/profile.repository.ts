import { randomUUID } from "crypto";
import { db } from "../db/connection";
import { Profile } from "../db/types";

export class ProfileRepository {
  /**
   * Find profile by user ID (excluding soft-deleted)
   */
  async findByUserId(userId: string): Promise<Profile | undefined> {
    const profile = await db
      .selectFrom("profiles")
      .selectAll()
      .where("userId", "=", userId)
      .where("deletedAt", "is", null)
      .executeTakeFirst();

    return profile as unknown as Profile | undefined;
  }

  /**
   * Create a new profile
   */
  async create(data: {
    userId: string;
    phoneNumber?: string;
    firstName?: string;
    lastName?: string;
  }): Promise<Profile> {
    const [profile] = await db
      .insertInto("profiles")
      .values({
        id: randomUUID(),
        userId: data.userId,
        phoneNumber: data.phoneNumber || null,
        firstName: data.firstName || null,
        lastName: data.lastName || null,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returningAll()
      .execute();

    return profile as unknown as Profile;
  }

  /**
   * Update profile
   */
  async update(
    userId: string,
    data: {
      phoneNumber?: string;
      firstName?: string;
      lastName?: string;
    }
  ): Promise<Profile | undefined> {
    const [profile] = await db
      .updateTable("profiles")
      .set({
        ...data,
        updatedAt: new Date(),
      })
      .where("userId", "=", userId)
      .where("deletedAt", "is", null)
      .returningAll()
      .execute();

    return profile as unknown as Profile | undefined;
  }
}

export default new ProfileRepository();

