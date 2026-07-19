import { v4 as uuid } from "uuid";
import { db, schema } from "../../db/index.js";
import { eq, and } from "drizzle-orm";

export class FavoritesService {
  async list(customerId: string) {
    const data = await db.select({
      chefId: schema.favorites.chefId,
      createdAt: schema.favorites.createdAt,
    })
      .from(schema.favorites)
      .where(eq(schema.favorites.customerId, customerId))
      .orderBy(schema.favorites.createdAt);

    return { data };
  }

  async add(customerId: string, chefId: string) {
    const [existing] = await db.select().from(schema.favorites)
      .where(and(eq(schema.favorites.customerId, customerId), eq(schema.favorites.chefId, chefId)))
      .limit(1);

    if (existing) {
      return { message: "Chef already in favorites" };
    }

    await db.insert(schema.favorites).values({
      id: uuid(),
      customerId,
      chefId,
      createdAt: new Date().toISOString(),
    });

    return { message: "Chef added to favorites" };
  }

  async remove(customerId: string, chefId: string) {
    await db.delete(schema.favorites)
      .where(and(eq(schema.favorites.customerId, customerId), eq(schema.favorites.chefId, chefId)));

    return { message: "Chef removed from favorites" };
  }
}

export const favoritesService = new FavoritesService();
