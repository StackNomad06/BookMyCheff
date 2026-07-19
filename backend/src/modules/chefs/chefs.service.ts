import { db, schema } from "../../db/index.js";
import { eq, like, and, gte, lte, desc, sql } from "drizzle-orm";
import { AppError } from "../../lib/AppError.js";
import type { z } from "zod";
import type { listChefsQuerySchema } from "./chefs.schemas.js";

type ListChefsQuery = z.infer<typeof listChefsQuerySchema>;

export class ChefsService {
  async list(query: ListChefsQuery) {
    const conditions: any[] = [];

    if (query.q) {
      const q = `%${query.q}%`;
      const chefCuisineIds = await db.select({ id: schema.chefCuisines.chefId })
        .from(schema.chefCuisines)
        .where(like(schema.chefCuisines.cuisine, q));

      const userMatches = await db.select({ id: schema.users.id })
        .from(schema.users)
        .where(like(schema.users.name, q));

      const chefIds = [...new Set([...chefCuisineIds.map(r => r.id), ...userMatches.map(r => r.id)])];

      if (chefIds.length === 0) {
        return { data: [], pagination: { page: query.page, limit: query.limit, total: 0, totalPages: 0 }, facets: { cuisines: [] } };
      }

      conditions.push(sql`${schema.chefs.id} = ANY(${chefIds})`);
    }

    if (query.location) {
      conditions.push(like(schema.chefs.location, `%${query.location}%`));
    }
    if (query.minRating) {
      conditions.push(gte(schema.chefs.rating, query.minRating));
    }
    if (query.minExperience) {
      conditions.push(gte(schema.chefs.experienceYears, query.minExperience));
    }
    if (query.priceMin) {
      conditions.push(gte(schema.chefs.startingPrice, query.priceMin));
    }
    if (query.priceMax) {
      conditions.push(lte(schema.chefs.startingPrice, query.priceMax));
    }
    if (query.availableOnly) {
      conditions.push(eq(schema.chefs.available, true));
    }
    if (query.featured) {
      conditions.push(eq(schema.chefs.featured, true));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const sortMap: Record<string, any> = {
      rating: desc(schema.chefs.rating),
      "price-asc": sql`starting_price ASC`,
      "price-desc": sql`starting_price DESC`,
      popularity: desc(schema.chefs.completedEvents),
    };

    const chefsRaw = await db.select()
      .from(schema.chefs)
      .where(whereClause)
      .orderBy(sortMap[query.sort || "popularity"])
      .limit(query.limit)
      .offset((query.page - 1) * query.limit);

    const [countRow] = await db.select({ count: sql<number>`count(*)` }).from(schema.chefs).where(whereClause);
    const total = Number(countRow?.count ?? 0);

    const data = await Promise.all(chefsRaw.map(async (chef) => {
      const [user] = await db.select({ name: schema.users.name, avatar: schema.users.avatar })
        .from(schema.users).where(eq(schema.users.id, chef.id)).limit(1);

      const cuisines = (await db.select({ cuisine: schema.chefCuisines.cuisine })
        .from(schema.chefCuisines)
        .where(eq(schema.chefCuisines.chefId, chef.id))).map(r => r.cuisine);

      const eventTypes = (await db.select({ eventType: schema.chefEventTypes.eventType })
        .from(schema.chefEventTypes)
        .where(eq(schema.chefEventTypes.chefId, chef.id))).map(r => r.eventType);

      return {
        id: chef.id,
        name: user?.name || "",
        avatar: user?.avatar || null,
        coverImage: chef.coverImage,
        specialization: chef.specialization,
        rating: chef.rating,
        reviewCount: chef.reviewCount,
        experienceYears: chef.experienceYears,
        startingPrice: chef.startingPrice,
        location: chef.location,
        available: chef.available,
        featured: chef.featured,
        verified: chef.verified,
        cuisines,
        eventTypes,
        completedEvents: chef.completedEvents,
        responseTime: chef.responseTime,
      };
    }));

    const facetCuisines = await db.select({
      name: schema.chefCuisines.cuisine,
      count: sql<number>`count(*)`,
    })
      .from(schema.chefCuisines)
      .groupBy(schema.chefCuisines.cuisine)
      .orderBy(desc(sql`count`))
      .limit(20);

    return {
      data,
      pagination: { page: query.page, limit: query.limit, total, totalPages: Math.ceil(total / query.limit) },
      facets: { cuisines: facetCuisines },
    };
  }

  async getById(id: string) {
    const [chef] = await db.select().from(schema.chefs).where(eq(schema.chefs.id, id)).limit(1);
    if (!chef) {
      throw new AppError({ statusCode: 404, code: "NOT_FOUND", message: "Chef not found" });
    }

    const [user] = await db.select().from(schema.users).where(eq(schema.users.id, id)).limit(1);

    const cuisines = (await db.select({ cuisine: schema.chefCuisines.cuisine })
      .from(schema.chefCuisines).where(eq(schema.chefCuisines.chefId, id))).map(r => r.cuisine);

    const specialties = (await db.select({ name: schema.chefSpecialties.name })
      .from(schema.chefSpecialties).where(eq(schema.chefSpecialties.chefId, id))).map(r => r.name);

    const eventTypes = (await db.select({ eventType: schema.chefEventTypes.eventType })
      .from(schema.chefEventTypes).where(eq(schema.chefEventTypes.chefId, id))).map(r => r.eventType);

    const packages = (await db.select()
      .from(schema.pricingPackages)
      .where(eq(schema.pricingPackages.chefId, id))
      .orderBy(schema.pricingPackages.sortOrder)).map(p => ({
      id: p.id,
      name: p.name,
      description: p.description,
      pricePerPerson: p.pricePerPerson,
      minGuests: p.minGuests,
      courses: p.courses,
      features: JSON.parse(p.features || "[]"),
      popular: p.popular,
    }));

    const certifications = (await db.select()
      .from(schema.certifications)
      .where(eq(schema.certifications.chefId, id))).map(cert => ({
      id: cert.id,
      name: cert.name,
      issuer: cert.issuer,
      year: cert.year,
    }));

    const experience = (await db.select()
      .from(schema.experience)
      .where(eq(schema.experience.chefId, id))
      .orderBy(schema.experience.sortOrder)).map(exp => ({
      id: exp.id,
      role: exp.role,
      place: exp.place,
      startYear: exp.startYear,
      endYear: exp.endYear,
      description: exp.description,
    }));

    const portfolio = (await db.select({ imageUrl: schema.portfolioImages.imageUrl })
      .from(schema.portfolioImages)
      .where(eq(schema.portfolioImages.chefId, id))
      .orderBy(schema.portfolioImages.sortOrder)).map(p => p.imageUrl);

    const reviews = await db.select({ rating: schema.reviews.rating })
      .from(schema.reviews).where(eq(schema.reviews.chefId, id));

    const distribution: Record<string, number> = { "5": 0, "4": 0, "3": 0, "2": 0, "1": 0 };
    reviews.forEach(r => {
      const key = String(r.rating);
      if (distribution[key] !== undefined) distribution[key]++;
    });

    return {
      id: chef.id,
      name: user?.name || "",
      avatar: user?.avatar || null,
      coverImage: chef.coverImage,
      specialization: chef.specialization,
      bio: chef.bio || user?.bio || "",
      cuisines,
      specialties,
      rating: chef.rating,
      reviewCount: chef.reviewCount,
      experienceYears: chef.experienceYears,
      startingPrice: chef.startingPrice,
      location: chef.location,
      available: chef.available,
      featured: chef.featured,
      verified: chef.verified,
      eventTypes,
      responseTime: chef.responseTime,
      completedEvents: chef.completedEvents,
      packages,
      certifications,
      experience,
      portfolio,
      reviewStats: {
        average: chef.rating,
        total: chef.reviewCount,
        distribution,
      },
    };
  }

  async getReviews(chefId: string, page = 1, limit = 10) {
    const [countRow] = await db.select({ count: sql<number>`count(*)` })
      .from(schema.reviews).where(eq(schema.reviews.chefId, chefId));
    const total = Number(countRow?.count ?? 0);

    const rows = await db.select()
      .from(schema.reviews)
      .where(eq(schema.reviews.chefId, chefId))
      .orderBy(desc(schema.reviews.createdAt))
      .limit(limit)
      .offset((page - 1) * limit);

    const data = await Promise.all(rows.map(async (r) => {
      const [reply] = await db.select()
        .from(schema.reviewReplies)
        .where(eq(schema.reviewReplies.reviewId, r.id))
        .limit(1);

      return {
        id: r.id,
        chefId: r.chefId,
        author: r.authorName,
        avatar: r.authorAvatar,
        rating: r.rating,
        date: r.createdAt,
        eventType: r.eventType,
        comment: r.comment,
        reply: reply ? { text: reply.text, createdAt: reply.createdAt } : null,
      };
    }));

    return {
      data,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async getCuisines() {
    const data = await db.select({
      name: schema.chefCuisines.cuisine,
      count: sql<number>`count(distinct ${schema.chefCuisines.chefId})`,
    })
      .from(schema.chefCuisines)
      .groupBy(schema.chefCuisines.cuisine)
      .orderBy(desc(sql`count`));

    return { data };
  }

  async getEventTypes() {
    const data = (await db.select()
      .from(schema.eventTypes)
      .orderBy(schema.eventTypes.displayOrder)).map(et => ({
      name: et.name,
      description: et.description,
    }));

    return { data };
  }
}

export const chefsService = new ChefsService();
