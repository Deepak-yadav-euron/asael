import { randomUUID } from "crypto";
import { db } from "../db/connection";
import { sql } from "kysely";

export interface TalentPostWithRelations {
  id: string;
  userId: string;
  categoryId: string;
  title: string;
  description: string;
  price: string | null;
  location: string | null;
  isActive: boolean;
  views: number;
  createdAt: Date;
  updatedAt: Date;
  user?: {
    id: string;
    username: string;
    profile?: {
      firstName: string | null;
      lastName: string | null;
      avatarUrl: string | null;
      location: string | null;
    };
  };
  category?: {
    id: string;
    name: string;
    slug: string;
  };
  media?: Array<{
    id: string;
    url: string;
    type: string;
    mimeType: string;
    thumbnailUrl: string | null;
    sortOrder: number;
  }>;
  stats?: {
    ratingsCount: number;
    averageRating: number;
  };
}

export interface TalentPost {
  id: string;
  userId: string;
  categoryId: string;
  title: string;
  description: string;
  price: string | null;
  isActive: boolean;
  views: number;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

export class TalentPostRepository {
  /**
   * Get all posts with pagination
   */
  async findAll(options: {
    categoryId?: string;
    userId?: string;
    search?: string;
    cursor?: string;
    limit?: number;
  }): Promise<{ posts: TalentPostWithRelations[]; nextCursor: string | null; hasMore: boolean }> {
    const limit = options.limit || 10;

    let query = db
      .selectFrom("talent_posts")
      .innerJoin("users", "users.id", "talent_posts.userId")
      .leftJoin("profiles", "profiles.userId", "users.id")
      .innerJoin("categories", "categories.id", "talent_posts.categoryId")
      .where("talent_posts.deletedAt", "is", null)
      .where("talent_posts.isActive", "=", true)
      .select([
        "talent_posts.id",
        "talent_posts.userId",
        "talent_posts.categoryId",
        "talent_posts.title",
        "talent_posts.description",
        "talent_posts.price",
        "talent_posts.location",
        "talent_posts.views",
        "talent_posts.createdAt",
        "talent_posts.updatedAt",
        "users.id as user_id",
        "users.username as user_username",
        "profiles.firstName as user_firstName",
        "profiles.lastName as user_lastName",
        "profiles.avatarUrl as user_avatarUrl",
        "profiles.location as user_location",
        "categories.id as category_id",
        "categories.name as category_name",
        "categories.slug as category_slug",
      ])
      .orderBy("talent_posts.createdAt", "desc");

    if (options.categoryId) {
      query = query.where("talent_posts.categoryId", "=", options.categoryId);
    }

    if (options.userId) {
      query = query.where("talent_posts.userId", "=", options.userId);
    }

    if (options.search) {
      const searchTerm = `%${options.search}%`;
      query = query.where((eb) =>
        eb.or([
          eb("talent_posts.title", "ilike", searchTerm),
          eb("talent_posts.description", "ilike", searchTerm),
        ])
      );
    }

    if (options.cursor) {
      const cursorPost = await db
        .selectFrom("talent_posts")
        .select(["createdAt"])
        .where("id", "=", options.cursor)
        .executeTakeFirst();

      if (cursorPost) {
        query = query.where("talent_posts.createdAt", "<", cursorPost.createdAt);
      }
    }

    const rows = await query.limit(limit + 1).execute();

    const hasMore = rows.length > limit;
    const posts = rows.slice(0, limit);
    const nextCursor = hasMore ? posts[posts.length - 1]?.id : null;

    // Get media and stats for each post
    const postIds = posts.map((p) => p.id);
    
    const mediaResults = postIds.length > 0 
      ? await db
          .selectFrom("media")
          .selectAll()
          .where("talentPostId", "in", postIds)
          .where("deletedAt", "is", null)
          .orderBy("sortOrder", "asc")
          .execute()
      : [];

    const ratingStats = postIds.length > 0
      ? await db
          .selectFrom("ratings")
          .select([
            "talentPostId",
            sql<number>`count(*)::int`.as("count"),
            sql<number>`coalesce(avg(value), 0)::float`.as("avg"),
          ])
          .where("talentPostId", "in", postIds)
          .where("deletedAt", "is", null)
          .groupBy("talentPostId")
          .execute()
      : [];

    const mediaByPostId = new Map<string, any[]>();
    mediaResults.forEach((m) => {
      if (m.talentPostId) {
        if (!mediaByPostId.has(m.talentPostId)) {
          mediaByPostId.set(m.talentPostId, []);
        }
        mediaByPostId.get(m.talentPostId)!.push(m);
      }
    });

    const statsByPostId = new Map<string, { ratingsCount: number; averageRating: number }>();
    ratingStats.forEach((s) => {
      if (s.talentPostId) {
        statsByPostId.set(s.talentPostId, {
          ratingsCount: s.count,
          averageRating: Math.round(s.avg * 10) / 10,
        });
      }
    });

    const result: TalentPostWithRelations[] = posts.map((row) => ({
      id: row.id,
      userId: row.userId,
      categoryId: row.categoryId,
      title: row.title,
      description: row.description,
      price: row.price,
      location: row.location,
      isActive: true,
      views: row.views,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
      user: {
        id: row.user_id,
        username: row.user_username,
        profile: {
          firstName: row.user_firstName,
          lastName: row.user_lastName,
          avatarUrl: row.user_avatarUrl,
          location: row.user_location,
        },
      },
      category: {
        id: row.category_id,
        name: row.category_name,
        slug: row.category_slug,
      },
      media: (mediaByPostId.get(row.id) || []).map((m: any) => ({
        id: m.id,
        url: m.url,
        type: m.type,
        mimeType: m.mimeType,
        thumbnailUrl: m.thumbnailUrl,
        sortOrder: m.sortOrder,
      })),
      stats: statsByPostId.get(row.id) || { ratingsCount: 0, averageRating: 0 },
    }));

    return { posts: result, nextCursor, hasMore };
  }

  /**
   * Find post by ID with relations
   */
  async findById(id: string): Promise<TalentPostWithRelations | undefined> {
    const row = await db
      .selectFrom("talent_posts")
      .innerJoin("users", "users.id", "talent_posts.userId")
      .leftJoin("profiles", "profiles.userId", "users.id")
      .innerJoin("categories", "categories.id", "talent_posts.categoryId")
      .where("talent_posts.id", "=", id)
      .where("talent_posts.deletedAt", "is", null)
      .select([
        "talent_posts.id",
        "talent_posts.userId",
        "talent_posts.categoryId",
        "talent_posts.title",
        "talent_posts.description",
        "talent_posts.price",
        "talent_posts.location",
        "talent_posts.views",
        "talent_posts.createdAt",
        "talent_posts.updatedAt",
        "users.id as user_id",
        "users.username as user_username",
        "profiles.firstName as user_firstName",
        "profiles.lastName as user_lastName",
        "profiles.avatarUrl as user_avatarUrl",
        "profiles.location as user_location",
        "categories.id as category_id",
        "categories.name as category_name",
        "categories.slug as category_slug",
      ])
      .executeTakeFirst();

    if (!row) return undefined;

    // Get media
    const media = await db
      .selectFrom("media")
      .selectAll()
      .where("talentPostId", "=", id)
      .where("deletedAt", "is", null)
      .orderBy("sortOrder", "asc")
      .execute();

    // Get rating stats
    const stats = await db
      .selectFrom("ratings")
      .select([
        sql<number>`count(*)::int`.as("count"),
        sql<number>`coalesce(avg(value), 0)::float`.as("avg"),
      ])
      .where("talentPostId", "=", id)
      .where("deletedAt", "is", null)
      .executeTakeFirst();

    return {
      id: row.id,
      userId: row.userId,
      categoryId: row.categoryId,
      title: row.title,
      description: row.description,
      price: row.price,
      location: row.location,
      isActive: true,
      views: row.views,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
      user: {
        id: row.user_id,
        username: row.user_username,
        profile: {
          firstName: row.user_firstName,
          lastName: row.user_lastName,
          avatarUrl: row.user_avatarUrl,
          location: row.user_location,
        },
      },
      category: {
        id: row.category_id,
        name: row.category_name,
        slug: row.category_slug,
      },
      media: media.map((m: any) => ({
        id: m.id,
        url: m.url,
        type: m.type,
        mimeType: m.mimeType,
        thumbnailUrl: m.thumbnailUrl,
        sortOrder: m.sortOrder,
      })),
      stats: {
        ratingsCount: stats?.count || 0,
        averageRating: Math.round((stats?.avg || 0) * 10) / 10,
      },
    };
  }

  /**
   * Create a new talent post
   */
  async create(data: {
    userId: string;
    categoryId: string;
    title: string;
    description: string;
    price?: string;
    location?: string;
    media?: Array<{
      url: string;
      type: "IMAGE" | "VIDEO";
      mimeType: string;
      size?: number;
      thumbnailUrl?: string;
      sortOrder?: number;
    }>;
  }): Promise<TalentPost> {
    const postId = randomUUID();

    const [post] = await db
      .insertInto("talent_posts")
      .values({
        id: postId,
        userId: data.userId,
        categoryId: data.categoryId,
        title: data.title,
        description: data.description,
        price: data.price || null,
        location: data.location || null,
        isActive: true,
        views: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returningAll()
      .execute();

    // Insert media if provided
    if (data.media && data.media.length > 0) {
      await db
        .insertInto("media")
        .values(
          data.media.map((m, index) => ({
            id: randomUUID(),
            talentPostId: postId,
            url: m.url,
            type: m.type,
            mimeType: m.mimeType,
            size: m.size || null,
            thumbnailUrl: m.thumbnailUrl || null,
            sortOrder: m.sortOrder ?? index,
            createdAt: new Date(),
            updatedAt: new Date(),
          }))
        )
        .execute();
    }

    return post as unknown as TalentPost;
  }

  /**
   * Update a post
   */
  async update(
    id: string,
    data: {
      title?: string;
      description?: string;
      categoryId?: string;
      price?: string;
    }
  ): Promise<TalentPost | undefined> {
    const updateData: any = { updatedAt: new Date() };
    if (data.title) updateData.title = data.title;
    if (data.description) updateData.description = data.description;
    if (data.categoryId) updateData.categoryId = data.categoryId;
    if (data.price !== undefined) updateData.price = data.price || null;

    const [post] = await db
      .updateTable("talent_posts")
      .set(updateData)
      .where("id", "=", id)
      .where("deletedAt", "is", null)
      .returningAll()
      .execute();

    return post as unknown as TalentPost | undefined;
  }

  /**
   * Soft delete a post
   */
  async delete(id: string): Promise<boolean> {
    const result = await db
      .updateTable("talent_posts")
      .set({ deletedAt: new Date(), updatedAt: new Date() })
      .where("id", "=", id)
      .where("deletedAt", "is", null)
      .execute();

    return result.length > 0;
  }

  /**
   * Increment view count
   */
  async incrementViews(id: string): Promise<void> {
    await db
      .updateTable("talent_posts")
      .set({ views: sql`views + 1` })
      .where("id", "=", id)
      .execute();
  }
}

export default new TalentPostRepository();

