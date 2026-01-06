import { randomUUID } from "crypto";
import { db } from "../db/connection";
import { Follow } from "../db/types";
import { sql } from "kysely";

export class FollowRepository {
  /**
   * Check if user is following another user
   */
  async isFollowing(followerId: string, followingId: string): Promise<boolean> {
    const follow = await db
      .selectFrom("follows")
      .select(["id"])
      .where("followerId", "=", followerId)
      .where("followingId", "=", followingId)
      .where("deletedAt", "is", null)
      .executeTakeFirst();

    return !!follow;
  }

  /**
   * Follow a user
   */
  async follow(followerId: string, followingId: string): Promise<Follow> {
    // Check if already following
    const existing = await db
      .selectFrom("follows")
      .selectAll()
      .where("followerId", "=", followerId)
      .where("followingId", "=", followingId)
      .executeTakeFirst();

    if (existing) {
      // If soft-deleted, restore it
      if (existing.deletedAt) {
        const [restored] = await db
          .updateTable("follows")
          .set({ deletedAt: null })
          .where("id", "=", existing.id)
          .returningAll()
          .execute();
        return restored as unknown as Follow;
      }
      return existing as unknown as Follow;
    }

    const [follow] = await db
      .insertInto("follows")
      .values({
        id: randomUUID(),
        followerId,
        followingId,
        createdAt: new Date(),
      })
      .returningAll()
      .execute();

    return follow as unknown as Follow;
  }

  /**
   * Unfollow a user
   */
  async unfollow(followerId: string, followingId: string): Promise<boolean> {
    const result = await db
      .updateTable("follows")
      .set({ deletedAt: new Date() })
      .where("followerId", "=", followerId)
      .where("followingId", "=", followingId)
      .where("deletedAt", "is", null)
      .execute();

    return result.length > 0;
  }

  /**
   * Toggle follow status
   */
  async toggleFollow(followerId: string, followingId: string): Promise<{ isFollowing: boolean }> {
    const isCurrentlyFollowing = await this.isFollowing(followerId, followingId);
    
    if (isCurrentlyFollowing) {
      await this.unfollow(followerId, followingId);
      return { isFollowing: false };
    } else {
      await this.follow(followerId, followingId);
      return { isFollowing: true };
    }
  }

  /**
   * Get follower count for a user
   */
  async getFollowerCount(userId: string): Promise<number> {
    const result = await db
      .selectFrom("follows")
      .select(sql<number>`count(*)::int`.as("count"))
      .where("followingId", "=", userId)
      .where("deletedAt", "is", null)
      .executeTakeFirst();

    return result?.count || 0;
  }

  /**
   * Get following count for a user
   */
  async getFollowingCount(userId: string): Promise<number> {
    const result = await db
      .selectFrom("follows")
      .select(sql<number>`count(*)::int`.as("count"))
      .where("followerId", "=", userId)
      .where("deletedAt", "is", null)
      .executeTakeFirst();

    return result?.count || 0;
  }

  /**
   * Get follow stats for a user
   */
  async getFollowStats(userId: string): Promise<{ followers: number; following: number }> {
    const [followers, following] = await Promise.all([
      this.getFollowerCount(userId),
      this.getFollowingCount(userId),
    ]);

    return { followers, following };
  }

  /**
   * Get followers of a user
   */
  async getFollowers(
    userId: string,
    options: { cursor?: string; limit?: number }
  ): Promise<{ users: any[]; nextCursor: string | null; hasMore: boolean }> {
    const limit = options.limit || 20;

    let query = db
      .selectFrom("follows")
      .innerJoin("users", "users.id", "follows.followerId")
      .leftJoin("profiles", "profiles.userId", "users.id")
      .where("follows.followingId", "=", userId)
      .where("follows.deletedAt", "is", null)
      .where("users.deletedAt", "is", null)
      .select([
        "follows.id as followId",
        "follows.createdAt as followedAt",
        "users.id",
        "users.username",
        "profiles.firstName",
        "profiles.lastName",
        "profiles.avatarUrl",
        "profiles.location",
      ])
      .orderBy("follows.createdAt", "desc");

    if (options.cursor) {
      const cursorFollow = await db
        .selectFrom("follows")
        .select(["createdAt"])
        .where("id", "=", options.cursor)
        .executeTakeFirst();

      if (cursorFollow) {
        query = query.where("follows.createdAt", "<", cursorFollow.createdAt);
      }
    }

    const rows = await query.limit(limit + 1).execute();

    const hasMore = rows.length > limit;
    const users = rows.slice(0, limit).map((row) => ({
      id: row.id,
      username: row.username,
      firstName: row.firstName,
      lastName: row.lastName,
      avatarUrl: row.avatarUrl,
      location: row.location,
      followedAt: row.followedAt,
    }));
    const nextCursor = hasMore ? rows[rows.length - 2]?.followId : null;

    return { users, nextCursor, hasMore };
  }

  /**
   * Get users that a user is following
   */
  async getFollowing(
    userId: string,
    options: { cursor?: string; limit?: number }
  ): Promise<{ users: any[]; nextCursor: string | null; hasMore: boolean }> {
    const limit = options.limit || 20;

    let query = db
      .selectFrom("follows")
      .innerJoin("users", "users.id", "follows.followingId")
      .leftJoin("profiles", "profiles.userId", "users.id")
      .where("follows.followerId", "=", userId)
      .where("follows.deletedAt", "is", null)
      .where("users.deletedAt", "is", null)
      .select([
        "follows.id as followId",
        "follows.createdAt as followedAt",
        "users.id",
        "users.username",
        "profiles.firstName",
        "profiles.lastName",
        "profiles.avatarUrl",
        "profiles.location",
      ])
      .orderBy("follows.createdAt", "desc");

    if (options.cursor) {
      const cursorFollow = await db
        .selectFrom("follows")
        .select(["createdAt"])
        .where("id", "=", options.cursor)
        .executeTakeFirst();

      if (cursorFollow) {
        query = query.where("follows.createdAt", "<", cursorFollow.createdAt);
      }
    }

    const rows = await query.limit(limit + 1).execute();

    const hasMore = rows.length > limit;
    const users = rows.slice(0, limit).map((row) => ({
      id: row.id,
      username: row.username,
      firstName: row.firstName,
      lastName: row.lastName,
      avatarUrl: row.avatarUrl,
      location: row.location,
      followedAt: row.followedAt,
    }));
    const nextCursor = hasMore ? rows[rows.length - 2]?.followId : null;

    return { users, nextCursor, hasMore };
  }
}

export default new FollowRepository();

