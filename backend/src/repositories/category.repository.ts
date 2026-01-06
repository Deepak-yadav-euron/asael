import { randomUUID } from "crypto";
import { db } from "../db/connection";
import { Category } from "../db/types";

export class CategoryRepository {
  /**
   * Get all active categories
   */
  async findAll(): Promise<Category[]> {
    const categories = await db
      .selectFrom("categories")
      .selectAll()
      .where("deletedAt", "is", null)
      .where("isActive", "=", true)
      .orderBy("sortOrder", "asc")
      .orderBy("name", "asc")
      .execute();

    return categories as unknown as Category[];
  }

  /**
   * Get top-level categories (level 0)
   */
  async findMainCategories(): Promise<Category[]> {
    const categories = await db
      .selectFrom("categories")
      .selectAll()
      .where("deletedAt", "is", null)
      .where("isActive", "=", true)
      .where("level", "=", 0)
      .orderBy("sortOrder", "asc")
      .orderBy("name", "asc")
      .execute();

    return categories as unknown as Category[];
  }

  /**
   * Get subcategories by parent ID
   */
  async findByParentId(parentId: string): Promise<Category[]> {
    const categories = await db
      .selectFrom("categories")
      .selectAll()
      .where("deletedAt", "is", null)
      .where("isActive", "=", true)
      .where("parentId", "=", parentId)
      .orderBy("sortOrder", "asc")
      .orderBy("name", "asc")
      .execute();

    return categories as unknown as Category[];
  }

  /**
   * Find category by ID
   */
  async findById(id: string): Promise<Category | undefined> {
    const category = await db
      .selectFrom("categories")
      .selectAll()
      .where("id", "=", id)
      .where("deletedAt", "is", null)
      .executeTakeFirst();

    return category as unknown as Category | undefined;
  }

  /**
   * Find category by slug
   */
  async findBySlug(slug: string): Promise<Category | undefined> {
    const category = await db
      .selectFrom("categories")
      .selectAll()
      .where("slug", "=", slug)
      .where("deletedAt", "is", null)
      .executeTakeFirst();

    return category as unknown as Category | undefined;
  }

  /**
   * Create a new category
   */
  async create(data: {
    name: string;
    slug: string;
    description?: string;
    parentId?: string;
    level?: number;
    sortOrder?: number;
  }): Promise<Category> {
    const [category] = await db
      .insertInto("categories")
      .values({
        id: randomUUID(),
        name: data.name,
        slug: data.slug,
        description: data.description || null,
        parentId: data.parentId || null,
        level: data.level ?? 0,
        sortOrder: data.sortOrder ?? 0,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returningAll()
      .execute();

    return category as unknown as Category;
  }
}

export default new CategoryRepository();

