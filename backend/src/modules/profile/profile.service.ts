import bcrypt from "bcryptjs";
import { db, schema } from "../../db/index.js";
import { eq } from "drizzle-orm";
import { AppError } from "../../lib/AppError.js";

export class ProfileService {
  async get(userId: string) {
    const [user] = await db.select().from(schema.users).where(eq(schema.users.id, userId)).limit(1);
    if (!user) {
      throw new AppError({ statusCode: 404, code: "NOT_FOUND", message: "User not found" });
    }
    return {
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        phone: user.phone,
        location: user.location,
        bio: user.bio,
        createdAt: user.createdAt,
      },
    };
  }

  async update(userId: string, input: { name?: string; phone?: string; location?: string; bio?: string }) {
    const updates: Record<string, any> = { updatedAt: new Date().toISOString() };
    if (input.name !== undefined) updates.name = input.name;
    if (input.phone !== undefined) updates.phone = input.phone;
    if (input.location !== undefined) updates.location = input.location;
    if (input.bio !== undefined) updates.bio = input.bio;

    await db.update(schema.users).set(updates).where(eq(schema.users.id, userId));

    return this.get(userId);
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string) {
    const [user] = await db.select().from(schema.users).where(eq(schema.users.id, userId)).limit(1);
    if (!user) {
      throw new AppError({ statusCode: 404, code: "NOT_FOUND", message: "User not found" });
    }

    const valid = bcrypt.compareSync(currentPassword, user.passwordHash);
    if (!valid) {
      throw new AppError({ statusCode: 400, code: "INVALID_PASSWORD", message: "Current password is incorrect" });
    }

    const passwordHash = bcrypt.hashSync(newPassword, 10);
    await db.update(schema.users).set({ passwordHash, updatedAt: new Date().toISOString() })
      .where(eq(schema.users.id, userId));

    return { message: "Password updated successfully" };
  }

  async deleteAccount(userId: string) {
    await db.delete(schema.users).where(eq(schema.users.id, userId));
    return { message: "Account deleted successfully" };
  }
}

export const profileService = new ProfileService();
