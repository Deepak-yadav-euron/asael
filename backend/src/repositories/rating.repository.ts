import { randomUUID } from "crypto";
import { db } from "../db/connection";
import { Rating } from "../db/types";
import { sql } from "kysely";

export class RatingRepository {
  /**
   * Rate a talent post
   */
  async ratePost(data: {
    raterId: string;
    talentPostId: string;
    value: number;
    comment?: string;
  }): Promise<Rating> {
    // Check if user already rated this post
    const existing = await db
      .selectFrom("ratings")
      .selectAll()
      .where("raterId", "=", data.raterId)
      .where("talentPostId", "=", data.talentPostId)
      .where("deletedAt", "is", null)
      .executeTakeFirst();

    if (existing) {
      // Update existing rating
      const [updated] = await db
        .updateTable("ratings")
        .set({
          value: data.value,
          comment: data.comment || null,
          updatedAt: new Date(),
        })
        .where("id", "=", existing.id)
        .returningAll()
        .execute();
      return updated as unknown as Rating;
    }

    // Create new rating
    const [rating] = await db
      .insertInto("ratings")
      .values({
        id: randomUUID(),
        raterId: data.raterId,
        talentPostId: data.talentPostId,
        ratedId: null,
        value: data.value,
        comment: data.comment || null,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returningAll()
      .execute();

    return rating as unknown as Rating;
  }

  /**
   * Rate a user
   */
  async rateUser(data: {
    raterId: string;
    ratedId: string;
    value: number;
    comment?: string;
  }): Promise<Rating> {
    // Check if user already rated this user
    const existing = await db
      .selectFrom("ratings")
      .selectAll()
      .where("raterId", "=", data.raterId)
      .where("ratedId", "=", data.ratedId)
      .where("deletedAt", "is", null)
      .executeTakeFirst();

    if (existing) {
      // Update existing rating
      const [updated] = await db
        .updateTable("ratings")
        .set({
          value: data.value,
          comment: data.comment || null,
          updatedAt: new Date(),
        })
        .where("id", "=", existing.id)
        .returningAll()
        .execute();
      return updated as unknown as Rating;
    }

    // Create new rating
    const [rating] = await db
      .insertInto("ratings")
      .values({
        id: randomUUID(),
        raterId: data.raterId,
        ratedId: data.ratedId,
        talentPostId: null,
        value: data.value,
        comment: data.comment || null,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returningAll()
      .execute();

    return rating as unknown as Rating;
  }

  /**
   * Get ratings for a talent post
   */
  async getPostRatings(
    talentPostId: string,
    options: { cursor?: string; limit?: number }
  ): Promise<{ ratings: any[]; nextCursor: string | null; hasMore: boolean }> {
    const limit = options.limit || 20;

    let query = db
      .selectFrom("ratings")
      .innerJoin("users", "users.id", "ratings.raterId")
      .leftJoin("profiles", "profiles.userId", "users.id")
      .where("ratings.talentPostId", "=", talentPostId)
      .where("ratings.deletedAt", "is", null)
      .select([
        "ratings.id",
        "ratings.value",
        "ratings.comment",
        "ratings.createdAt",
        "users.id as userId",
        "users.username",
        "profiles.firstName",
        "profiles.lastName",
        "profiles.avatarUrl",
      ])
      .orderBy("ratings.createdAt", "desc");

    if (options.cursor) {
      const cursorRating = await db
        .selectFrom("ratings")
        .select(["createdAt"])
        .where("id", "=", options.cursor)
        .executeTakeFirst();

      if (cursorRating) {
        query = query.where("ratings.createdAt", "<", cursorRating.createdAt);
      }
    }

    const rows = await query.limit(limit + 1).execute();

    const hasMore = rows.length > limit;
    const ratings = rows.slice(0, limit).map((row) => ({
      id: row.id,
      value: row.value,
      comment: row.comment,
      createdAt: row.createdAt,
      user: {
        id: row.userId,
        username: row.username,
        firstName: row.firstName,
        lastName: row.lastName,
        avatarUrl: row.avatarUrl,
      },
    }));
    const nextCursor = hasMore ? ratings[ratings.length - 1]?.id : null;

    return { ratings, nextCursor, hasMore };
  }

  /**
   * Get ratings for a user
   */
  async getUserRatings(
    userId: string,
    options: { cursor?: string; limit?: number }
  ): Promise<{ ratings: any[]; nextCursor: string | null; hasMore: boolean }> {
    const limit = options.limit || 20;

    let query = db
      .selectFrom("ratings")
      .innerJoin("users", "users.id", "ratings.raterId")
      .leftJoin("profiles", "profiles.userId", "users.id")
      .where("ratings.ratedId", "=", userId)
      .where("ratings.deletedAt", "is", null)
      .select([
        "ratings.id",
        "ratings.value",
        "ratings.comment",
        "ratings.createdAt",
        "users.id as userId",
        "users.username",
        "profiles.firstName",
        "profiles.lastName",
        "profiles.avatarUrl",
      ])
      .orderBy("ratings.createdAt", "desc");

    if (options.cursor) {
      const cursorRating = await db
        .selectFrom("ratings")
        .select(["createdAt"])
        .where("id", "=", options.cursor)
        .executeTakeFirst();

      if (cursorRating) {
        query = query.where("ratings.createdAt", "<", cursorRating.createdAt);
      }
    }

    const rows = await query.limit(limit + 1).execute();

    const hasMore = rows.length > limit;
    const ratings = rows.slice(0, limit).map((row) => ({
      id: row.id,
      value: row.value,
      comment: row.comment,
      createdAt: row.createdAt,
      user: {
        id: row.userId,
        username: row.username,
        firstName: row.firstName,
        lastName: row.lastName,
        avatarUrl: row.avatarUrl,
      },
    }));
    const nextCursor = hasMore ? ratings[ratings.length - 1]?.id : null;

    return { ratings, nextCursor, hasMore };
  }

  /**
   * Get rating stats for a talent post
   */
  async getPostRatingStats(talentPostId: string): Promise<{ count: number; average: number }> {
    const result = await db
      .selectFrom("ratings")
      .select([
        sql<number>`count(*)::int`.as("count"),
        sql<number>`coalesce(avg(value), 0)::float`.as("avg"),
      ])
      .where("talentPostId", "=", talentPostId)
      .where("deletedAt", "is", null)
      .executeTakeFirst();

    return {
      count: result?.count || 0,
      average: Math.round((result?.avg || 0) * 10) / 10,
    };
  }

  /**
   * Get rating stats for a user (average of all ratings received)
   */
  async getUserRatingStats(userId: string): Promise<{ count: number; average: number }> {
    const result = await db
      .selectFrom("ratings")
      .select([
        sql<number>`count(*)::int`.as("count"),
        sql<number>`coalesce(avg(value), 0)::float`.as("avg"),
      ])
      .where("ratedId", "=", userId)
      .where("deletedAt", "is", null)
      .executeTakeFirst();

    return {
      count: result?.count || 0,
      average: Math.round((result?.avg || 0) * 10) / 10,
    };
  }

  /**
   * Get user's badge based on their average rating and rating count
   * Badge tiers per BRD:
   * - Diamond: 4.5+ avg with 50+ ratings
   * - Gold: 4.0+ avg with 25+ ratings
   * - Silver: 3.5+ avg with 10+ ratings
   * - Bronze: 3.0+ avg with 5+ ratings
   * - null: New user or below thresholds
   */
  async getUserBadge(userId: string): Promise<"diamond" | "gold" | "silver" | "bronze" | null> {
    const stats = await this.getUserRatingStats(userId);
    
    if (stats.count >= 50 && stats.average >= 4.5) return "diamond";
    if (stats.count >= 25 && stats.average >= 4.0) return "gold";
    if (stats.count >= 10 && stats.average >= 3.5) return "silver";
    if (stats.count >= 5 && stats.average >= 3.0) return "bronze";
    
    return null;
  }

  /**
   * Update a rating
   */
  async update(
    id: string,
    data: { value?: number; comment?: string }
  ): Promise<Rating | undefined> {
    const updateData: any = { updatedAt: new Date() };
    if (data.value !== undefined) updateData.value = data.value;
    if (data.comment !== undefined) updateData.comment = data.comment;

    const [rating] = await db
      .updateTable("ratings")
      .set(updateData)
      .where("id", "=", id)
      .where("deletedAt", "is", null)
      .returningAll()
      .execute();

    return rating as unknown as Rating | undefined;
  }

  /**
   * Delete a rating
   */
  async delete(id: string): Promise<boolean> {
    const result = await db
      .updateTable("ratings")
      .set({ deletedAt: new Date(), updatedAt: new Date() })
      .where("id", "=", id)
      .where("deletedAt", "is", null)
      .execute();

    return result.length > 0;
  }

  /**
   * Find rating by ID
   */
  async findById(id: string): Promise<Rating | undefined> {
    const rating = await db
      .selectFrom("ratings")
      .selectAll()
      .where("id", "=", id)
      .where("deletedAt", "is", null)
      .executeTakeFirst();

    return rating as unknown as Rating | undefined;
  }
}

export default new RatingRepository();

