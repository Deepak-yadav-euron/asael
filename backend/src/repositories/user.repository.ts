import { randomUUID } from "crypto";
import { db } from "../db/connection";
import { User } from "../db/types";

export class UserRepository {
  /**
   * Find user by email (excluding soft-deleted)
   */
  async findByEmail(email: string): Promise<User | undefined> {
    const user = await db
      .selectFrom("users")
      .selectAll()
      .where("email", "=", email)
      .where("deletedAt", "is", null)
      .executeTakeFirst();

    return user as unknown as User | undefined;
  }

  /**
   * Find user by phone number (excluding soft-deleted)
   */
  async findByPhone(phoneNumber: string): Promise<User | undefined> {
    const user = await db
      .selectFrom("users")
      .selectAll()
      .where("users.deletedAt", "is", null)
      .innerJoin("profiles", "profiles.userId", "users.id")
      .where("profiles.phoneNumber", "=", phoneNumber)
      .where("profiles.deletedAt", "is", null)
      .selectAll("users")
      .executeTakeFirst();

    return user as unknown as User | undefined;
  }

  /**
   * Find user by identifier (email or phone)
   */
  async findByIdentifier(identifier: string): Promise<User | undefined> {
    // Try email first
    const userByEmail = await this.findByEmail(identifier);
    if (userByEmail) {
      return userByEmail;
    }

    // Try phone
    const userByPhone = await this.findByPhone(identifier);
    return userByPhone;
  }

  /**
   * Create a new user
   */
  async create(data: {
    email: string;
    username: string;
    password: string;
  }): Promise<User> {
    const [user] = await db
      .insertInto("users")
      .values({
        id: randomUUID(),
        email: data.email,
        username: data.username,
        password: data.password,
        role: "USER",
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returningAll()
      .execute();

    return user as unknown as User;
  }

  /**
   * Check if username exists
   */
  async usernameExists(username: string): Promise<boolean> {
    const user = await db
      .selectFrom("users")
      .select(["id"])
      .where("username", "=", username)
      .where("deletedAt", "is", null)
      .executeTakeFirst();

    return !!user;
  }

  /**
   * Check if email exists
   */
  async emailExists(email: string): Promise<boolean> {
    const user = await db
      .selectFrom("users")
      .select(["id"])
      .where("email", "=", email)
      .where("deletedAt", "is", null)
      .executeTakeFirst();

    return !!user;
  }
}

export default new UserRepository();
